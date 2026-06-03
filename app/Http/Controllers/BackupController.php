<?php

namespace App\Http\Controllers;

use App\Models\Auditoria;
use App\Models\Backup;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Artisan;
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
        // Ejecutar el comando de backup en background
        Artisan::call('backup:realizar', ['--tipo' => 'manual']);

        return redirect('/backup')->with('success', 'Backup manual iniciado correctamente.');
    }

    public function descargar(Backup $backup)
    {
        if (!Storage::disk('local')->exists($backup->ruta)) {
            return back()->with('error', 'El archivo de backup no existe.');
        }

        Auditoria::registrar('backup', 'descargar', $backup->id);

        return Storage::disk('local')->download($backup->ruta, $backup->nombre_archivo);
    }
}
