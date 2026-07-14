<?php

namespace App\Http\Controllers;

use App\Exports\DocumentoExport;
use App\Models\Auditoria;
use App\Models\Documento;
use App\Services\EncriptacionService;
use Barryvdh\DomPDF\Facade\Pdf;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Inertia\Inertia;
use Maatwebsite\Excel\Facades\Excel;

class DocumentoController extends Controller
{
    protected EncriptacionService $encriptacionService;

    public function __construct(EncriptacionService $encriptacionService)
    {
        $this->encriptacionService = $encriptacionService;
    }

    public function index(Request $request)
    {
        $documentos = $this->consultaConFiltros($request)->paginate(15)->withQueryString();

        return Inertia::render('Documentos/Index', [
            'documentos' => $documentos,
            'filtros'    => $request->only(['tipo', 'estado', 'buscar']),
        ]);
    }

    // ── Exportar ────────────────────────────────────────────────────────────

    public function exportarExcel(Request $request)
    {
        $documentos = $this->consultaConFiltros($request)->get();

        return Excel::download(new DocumentoExport($documentos), 'Documentos_' . now()->format('d-m-Y') . '.xlsx');
    }

    public function exportarPdf(Request $request)
    {
        $documentos = $this->consultaConFiltros($request)->get();

        $pdf = Pdf::loadView('pdf.documentos', ['documentos' => $documentos])
            ->setPaper('a4', 'landscape');

        return $pdf->download('Documentos_' . now()->format('d-m-Y') . '.pdf');
    }

    private function consultaConFiltros(Request $request)
    {
        $query = Documento::with('creadoPor')->orderByDesc('fecha_documento');

        if ($request->filled('tipo')) {
            $query->where('tipo', $request->tipo);
        }
        if ($request->filled('estado')) {
            $query->where('estado', $request->estado);
        }
        if ($request->filled('buscar')) {
            $buscar = $request->buscar;
            $query->where(function ($q) use ($buscar) {
                $q->where('titulo', 'like', "%{$buscar}%")
                  ->orWhere('numero', 'like', "%{$buscar}%");
            });
        }

        return $query;
    }

    public function create()
    {
        return Inertia::render('Documentos/Create');
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'titulo'          => 'required|string|max:255',
            'tipo'            => 'required|in:nota,expediente,acta,circular,resolucion',
            'descripcion'     => 'nullable|string|max:3000',
            'fecha_documento' => 'required|date',
            'estado'          => 'required|in:borrador,activo,archivado',
            'archivo'         => 'nullable|file|mimes:pdf,doc,docx|max:10240',
        ]);

        $archivo_url = null;
        $archivo_hash = null;

        if ($request->hasFile('archivo')) {
            $archivoEncriptado = $this->encriptacionService->encriptarYAlmacenar(
                $request->file('archivo'),
                'documentos',
                $request->file('archivo')->getClientOriginalName()
            );
            $archivo_url = $archivoEncriptado['ruta'];
            $archivo_hash = $archivoEncriptado['hash'];
        }

        $documento = Documento::create([
            'numero'          => Documento::generarNumero($validated['tipo']),
            'titulo'          => $validated['titulo'],
            'tipo'            => $validated['tipo'],
            'descripcion'     => $validated['descripcion'] ?? null,
            'fecha_documento' => $validated['fecha_documento'],
            'estado'          => $validated['estado'],
            'archivo_url'     => $archivo_url,
            'archivo_hash'    => $archivo_hash,
            'creado_por'      => auth()->id(),
        ]);

        Auditoria::registrar('documentos', 'crear', $documento->id, null, $documento->toArray());

        return redirect('/documentos')->with('success', "Documento {$documento->numero} creado correctamente.");
    }

    public function show(Documento $documento)
    {
        return Inertia::render('Documentos/Show', [
            'documento' => $documento->load('creadoPor'),
        ]);
    }

    public function edit(Documento $documento)
    {
        return Inertia::render('Documentos/Edit', [
            'documento' => $documento,
        ]);
    }

    public function update(Request $request, Documento $documento)
    {
        $validated = $request->validate([
            'titulo'          => 'required|string|max:255',
            'descripcion'     => 'nullable|string|max:3000',
            'fecha_documento' => 'required|date',
            'estado'          => 'required|in:borrador,activo,archivado',
            'archivo'         => 'nullable|file|mimes:pdf,doc,docx|max:10240',
        ]);

        $anterior = $documento->toArray();

        if ($request->hasFile('archivo')) {
            // Eliminar archivo anterior encriptado
            if ($documento->archivo_url) {
                $this->encriptacionService->eliminar($documento->archivo_url);
            }

            // Encriptar y almacenar nuevo archivo
            $archivoEncriptado = $this->encriptacionService->encriptarYAlmacenar(
                $request->file('archivo'),
                'documentos',
                $request->file('archivo')->getClientOriginalName()
            );
            $validated['archivo_url'] = $archivoEncriptado['ruta'];
            $validated['archivo_hash'] = $archivoEncriptado['hash'];
        }

        $documento->update($validated);
        Auditoria::registrar('documentos', 'editar', $documento->id, $anterior, $documento->fresh()->toArray());

        return redirect('/documentos')->with('success', 'Documento actualizado correctamente.');
    }

    public function destroy(Documento $documento)
    {
        if ($documento->archivo_url) {
            $this->encriptacionService->eliminar($documento->archivo_url);
        }
        Auditoria::registrar('documentos', 'eliminar', $documento->id, $documento->toArray(), null);
        $documento->delete();

        return redirect('/documentos')->with('success', 'Documento eliminado.');
    }

    /**
     * Descargar archivo encriptado (desencriptado antes de enviar)
     */
    public function descargar(Documento $documento)
    {
        if (!$documento->archivo_url) {
            return back()->with('error', 'El documento no tiene archivo asociado.');
        }

        try {
            $archivo = $this->encriptacionService->desencriptarParaDescargar($documento->archivo_url);

            return response()->streamDownload(
                function () use ($archivo) {
                    echo $archivo['contenido'];
                },
                $archivo['nombre'],
                [
                    'Content-Type' => $archivo['mime_type'],
                    'Cache-Control' => 'no-cache, no-store, must-revalidate',
                    'Pragma' => 'no-cache',
                    'Expires' => '0',
                ]
            );
        } catch (\Exception $e) {
            \Log::error("Error al descargar documento: {$e->getMessage()}");
            return back()->with('error', 'Error al descargar el archivo.');
        }
    }
}

