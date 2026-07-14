<?php

namespace App\Providers;

use App\Models\CicloLectivo;
use App\Models\Documento;
use App\Models\Horario;
use App\Models\LicenciaPersonal;
use App\Models\Materia;
use App\Models\Personal;
use App\Models\Seccion;
use Illuminate\Support\Facades\Gate;
use Illuminate\Support\Facades\URL;
use Illuminate\Support\ServiceProvider;

class AppServiceProvider extends ServiceProvider
{
    public function register(): void {}

    public function boot(): void
    {
        // ── Gates ─────────────────────────────────────────────────────────────
        Gate::define('ver-auditoria', function ($user) {
            return in_array($user->role?->nombre, ['DIRECTOR', 'ADMIN_TI']);
        });

        Gate::define('realizar-backup', function ($user) {
            return in_array($user->role?->nombre, ['DIRECTOR', 'ADMIN_TI']);
        });

        Gate::define('gestionar-notificaciones', function ($user) {
            return in_array($user->role?->nombre, ['DIRECTOR', 'SECRETARIO', 'ADMIN_TI', 'DOCENTE']);
        });

        Gate::define('gestionar-documentos', function ($user) {
            return in_array($user->role?->nombre, ['DIRECTOR', 'SECRETARIO']);
        });

        // ── Policies ──────────────────────────────────────────────────────────
        Gate::policy(\App\Models\Personal::class,         \App\Policies\PersonalPolicy::class);
        Gate::policy(\App\Models\Documento::class,        \App\Policies\DocumentoPolicy::class);
        Gate::policy(\App\Models\LicenciaPersonal::class, \App\Policies\LicenciaPersonalPolicy::class);
        Gate::policy(CicloLectivo::class,                 \App\Policies\CicloLectivoPolicy::class);
        Gate::policy(Seccion::class,                      \App\Policies\SeccionPolicy::class);
        Gate::policy(Materia::class,                       \App\Policies\MateriaPolicy::class);
        Gate::policy(Horario::class,                      \App\Policies\HorarioPolicy::class);
        Gate::policy(\App\Models\Feriado::class,           \App\Policies\FeriadoPolicy::class);

        if ($this->app->environment('production')) {
            URL::forceScheme('https');
        }
    }
}
