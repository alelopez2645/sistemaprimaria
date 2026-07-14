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
        // CORRECCIÓN: se pasa --tipo=automatico para que el registro en BD
        // quede con tipo='automatico' y los tests lo distingan del manual.
        $schedule->command('backup:realizar', ['--tipo' => 'automatico'])
            ->dailyAt('02:00')
            ->name('backup-automatico')
            ->description('Backup automático cifrado del sistema')
            ->withoutOverlapping()
            ->onFailure(function () {
                \Illuminate\Support\Facades\Notification::route('mail', config('app.admin_email'))
                    ->notify(new \App\Notifications\BackupFalloNotification('El backup automático falló en el scheduler.'));
            });

        // ──────────────────────────────────────────────────────────────
        // Limpieza de Backups Antiguos
        // ──────────────────────────────────────────────────────────────
        $schedule->call(function () {
            \App\Models\Backup::limpiarBackupsAntiguos();
        })
            ->weeklyOn(0, '03:00')
            ->name('limpiar-backups')
            ->description('Limpia backups antiguos según política de retención');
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
