<?php

namespace App\Providers;

use App\Models\Personal;
use App\Models\Documento;
use App\Models\LicenciaPersonal;
use App\Policies\PersonalPolicy;
use App\Policies\DocumentoPolicy;
use App\Policies\LicenciaPersonalPolicy;
use Illuminate\Support\Facades\Gate;
use Illuminate\Support\ServiceProvider;

class AppServiceProvider extends ServiceProvider
{
    /**
     * Mapeo modelo → Policy.
     * Laravel lo usa automáticamente para $this->authorize() en controllers
     * y @can / @cannot en Blade/Inertia.
     */
    protected array $policies = [
        Personal::class        => PersonalPolicy::class,
        Documento::class       => DocumentoPolicy::class,
        LicenciaPersonal::class => LicenciaPersonalPolicy::class,
    ];

    public function register(): void
    {
        //
    }

    public function boot(): void
    {
        // Registrar policies
        foreach ($this->policies as $model => $policy) {
            Gate::policy($model, $policy);
        }

        // Gates simples para acciones que no dependen de un modelo específico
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
    }
}
