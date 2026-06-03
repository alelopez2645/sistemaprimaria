<?php

use App\Console\Commands\RealizarBackup;
use Illuminate\Foundation\Inspiring;
use Illuminate\Support\Facades\Artisan;
use Illuminate\Support\Facades\Schedule;

Artisan::command('inspire', function () {
    $this->comment(Inspiring::quote());
})->purpose('Display an inspiring quote');

// Backup automático diario a las 2:00 AM
Schedule::command(RealizarBackup::class, ['--tipo=automatico'])
    ->dailyAt('02:00')
    ->onFailure(function () {
        \Illuminate\Support\Facades\Log::error('Backup automático fallido: ' . now());
    })
    ->appendOutputTo(storage_path('logs/backup.log'));
