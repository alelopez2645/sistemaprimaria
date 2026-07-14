<?php

namespace App\Http\Controllers;

use App\Jobs\RealizarBackupJob;
use App\Models\Auditoria;
use App\Models\Backup;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Crypt;
use Illuminate\Support\Facades\Storage;
use Inertia\Inertia;

class BackupController extends Controller
{
    public function index()
    {
        $backups = Backup::with('realizadoPor')
            ->orderByDesc('created_at')
            ->paginate(20);

        return Inertia::render('Backup/Index', [
            'backups' => $backups,
        ]);
    }

    public function realizar(Request $request)
    {
        // CORRECCIÓN: se despacha como Job en la cola para no bloquear la respuesta HTTP.
        // El worker de cola ejecuta el backup en segundo plano.
        // Asegurate de tener corriendo: php artisan queue:work
        RealizarBackupJob::dispatch(auth()->id());

        return redirect('/backup')->with('success', 'Backup manual iniciado. Aparecerá en el listado cuando finalice.');
    }

    /**
     * Descarga el backup ya desencriptado (.sql), verificando integridad
     * contra el hash SHA-256 guardado al momento de crearlo. Mismo patrón
     * que DocumentoController::descargar() y
     * LicenciaPersonalController::descargarAdjunto(): el archivo nunca
     * queda desencriptado en disco, solo se desencripta al vuelo para
     * la respuesta.
     */
    public function descargar(Backup $backup)
    {
        if (! Storage::disk('local')->exists($backup->ruta)) {
            return back()->with('error', 'El archivo de backup no existe en el servidor.');
        }

        $contenidoCifrado = Storage::disk('local')->get($backup->ruta);

        if ($backup->hash_sha256 && hash('sha256', $contenidoCifrado) !== $backup->hash_sha256) {
            return back()->with('error', 'Integridad del backup comprometida: el hash SHA-256 no coincide.');
        }

        try {
            $contenido = Crypt::decryptString($contenidoCifrado);
        } catch (\Exception $e) {
            return back()->with('error', 'No se pudo desencriptar el backup: ' . $e->getMessage());
        }

        Auditoria::registrar('backup', 'descargar', $backup->id);

        return response()->streamDownload(
            function () use ($contenido) {
                echo $contenido;
            },
            $backup->nombre_archivo,
            [
                'Content-Type'  => 'application/sql',
                'Cache-Control' => 'no-cache, no-store, must-revalidate',
                'Pragma'        => 'no-cache',
                'Expires'       => '0',
            ]
        );
    }
}
