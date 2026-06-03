<?php

namespace App\Console;

use Illuminate\Console\Scheduling\Schedule;
use Illuminate\Foundation\Console\Kernel as ConsoleKernel;

class Kernel extends ConsoleKernel
{
    /**
     * Define the application's command schedule.
     */
    protected function schedule(Schedule $schedule): void
    {
        // ──────────────────────────────────────────────────────────────
        // Backup Automático Diario
        // ──────────────────────────────────────────────────────────────
        // Se ejecuta a las 02:00 hs (madrugada) diariamente
        // Cifrado: AES-256-CBC
        // Retención: 7 diarios, 4 semanales, 12 mensuales (rotación automática)
        $schedule->command('backup:realizar')
            ->dailyAt('02:00')
            ->name('backup-automatico')
            ->description('Backup automático cifrado del sistema')
            ->withoutOverlapping()
            ->onFailure(function () {
                // Notificación en caso de fallo
                \Illuminate\Support\Facades\Notification::route('mail', config('app.admin_email'))
                    ->notify(new \App\Notifications\BackupFalloNotification());
            });

        // ──────────────────────────────────────────────────────────────
        // Limpieza de Backups Antiguos
        // ──────────────────────────────────────────────────────────────
        // Se ejecuta cada domingo a las 03:00 hs
        $schedule->call(function () {
            \App\Models\Backup::limpiarBackupsAntiguos();
        })
            ->weeklyOn(0, '03:00')
            ->name('limpiar-backups')
            ->description('Limpia backups antiguos según política de retención');

        // ──────────────────────────────────────────────────────────────
        // Purga de Datos de Auditoría (Opcional - cada 6 meses)
        // ──────────────────────────────────────────────────────────────
        // Descomenta si deseas archivar auditoría antiga
        // $schedule->command('auditoria:purgar')
        //     ->monthlyOn(1, '04:00');
    }

    /**
     * Register the commands for the application.
     */
    protected function commands(): void
    {
        $this->load(__DIR__ . '/Commands');

        require base_path('routes/console.php');
    }
}
