<?php

namespace App\Http\Controllers;

use App\Models\Personal;
use App\Models\PersonalDocumento;
use App\Services\EncriptacionService;
use Illuminate\Http\Request;

class PersonalDocumentoController extends Controller
{
    private const TIPOS_VALIDOS = ['dni', 'titulo', 'cupof', 'cv', 'certificado_medico', 'otro'];

    private const MIMES_PERMITIDOS = 'pdf,jpg,jpeg,png,webp';

    private const TAMANO_MAX_KB = 10240; // 10 MB

    public function __construct(
        private readonly EncriptacionService $encriptacionService
    ) {}

    public function store(Request $request, Personal $personal)
    {
        $this->authorize('update', $personal);

        $validated = $request->validate([
            'tipo'     => ['required', 'in:' . implode(',', self::TIPOS_VALIDOS)],
            'archivo'  => ['required', 'file', 'mimes:' . self::MIMES_PERMITIDOS, 'max:' . self::TAMANO_MAX_KB],
        ], [
            'archivo.required' => 'Elegí un archivo para subir.',
            'archivo.mimes'    => 'Solo se aceptan archivos PDF, JPG, PNG o WEBP.',
            'archivo.max'      => 'El archivo no puede superar los 10 MB.',
        ]);

        $archivo = $request->file('archivo');
        $nombreOriginal = $archivo->getClientOriginalName();
        $mimeType = $archivo->getMimeType();
        $tamano = $archivo->getSize();

        // Cifrado AES-256 (mismo patrón que Documentos y Licencias)
        $archivoEncriptado = $this->encriptacionService->encriptarYAlmacenar(
            $archivo,
            'personal',
            $nombreOriginal
        );

        PersonalDocumento::create([
            'personal_id'     => $personal->id,
            'tipo'            => $validated['tipo'],
            'nombre_original' => $nombreOriginal,
            'ruta'            => $archivoEncriptado['ruta'],
            'archivo_hash'    => $archivoEncriptado['hash'],
            'mime_type'       => $mimeType,
            'tamano'          => $tamano,
            'subido_por'      => $request->user()->id,
        ]);

        return redirect()->back()->with('success', 'Documento subido correctamente.');
    }

    /**
     * Muestra el archivo inline (en el navegador), desencriptándolo al vuelo.
     * No se guarda copia desencriptada en disco.
     */
    public function ver(PersonalDocumento $documento)
    {
        $this->authorize('view', $documento->personal);

        try {
            $archivo = $this->encriptacionService->desencriptarParaDescargar($documento->ruta);
        } catch (\Exception $e) {
            abort(404, 'El archivo ya no está disponible.');
        }

        return response($archivo['contenido'], 200, [
            'Content-Type'        => $archivo['mime_type'],
            'Content-Disposition' => 'inline; filename="' . $archivo['nombre'] . '"',
            'Cache-Control'       => 'no-cache, no-store, must-revalidate',
            'Pragma'              => 'no-cache',
            'Expires'             => '0',
        ]);
    }

    public function destroy(PersonalDocumento $documento)
    {
        $this->authorize('update', $documento->personal);

        $this->encriptacionService->eliminar($documento->ruta);
        $documento->delete();

        return redirect()->back()->with('success', 'Documento eliminado.');
    }
}
