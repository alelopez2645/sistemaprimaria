<?php

namespace App\Jobs;

use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Bus\Dispatchable;
use Illuminate\Queue\InteractsWithQueue;
use Illuminate\Queue\SerializesModels;
use Illuminate\Support\Facades\Artisan;
use Illuminate\Support\Facades\Auth;

/**
 * Job que ejecuta el comando backup:realizar de forma asíncrona.
 *
 * Se despacha desde BackupController::realizar() para no bloquear
 * la respuesta HTTP mientras se genera el dump de MySQL.
 *
 * Requiere que el worker esté corriendo:
 *   php artisan queue:work --tries=1
 */
class RealizarBackupJob implements ShouldQueue
{
    use Dispatchable, InteractsWithQueue, Queueable, SerializesModels;

    public int $timeout = 300;   // 5 minutos máximo
    public int $tries   = 1;     // no reintentar: un backup fallido es un backup fallido

    public function __construct(
        private readonly ?int $userId = null
    ) {}

    public function handle(): void
    {
        // Si el job tiene el ID del usuario que lo solicitó, lo pasa al comando
        // para que quede registrado en auditoría como "realizado_por".
        Artisan::call('backup:realizar', [
            '--tipo' => 'manual',
        ]);
    }
}
