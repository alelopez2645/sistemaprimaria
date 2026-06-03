<?php

namespace App\Policies;

use App\Models\LicenciaPersonal;
use App\Models\User;

/**
 * Rol DIRECTOR   → puede ver, aprobar, rechazar y eliminar
 * Rol SECRETARIO → puede ver y crear solicitudes
 * Rol DOCENTE    → solo puede ver y crear sus propias solicitudes
 */
class LicenciaPersonalPolicy
{
    public function viewAny(User $user): bool
    {
        return in_array($user->role?->nombre, ['DIRECTOR', 'SECRETARIO', 'ADMIN_TI', 'DOCENTE']);
    }

    public function view(User $user, LicenciaPersonal $licencia): bool
    {
        // Docentes solo ven sus propias licencias
        if ($user->role?->nombre === 'DOCENTE') {
            return $licencia->solicitada_por === $user->id;
        }
        return in_array($user->role?->nombre, ['DIRECTOR', 'SECRETARIO', 'ADMIN_TI']);
    }

    public function create(User $user): bool
    {
        return in_array($user->role?->nombre, ['DIRECTOR', 'SECRETARIO', 'DOCENTE']);
    }

    public function aprobar(User $user, LicenciaPersonal $licencia): bool
    {
        return $user->role?->nombre === 'DIRECTOR';
    }

    public function rechazar(User $user, LicenciaPersonal $licencia): bool
    {
        return $user->role?->nombre === 'DIRECTOR';
    }

    public function delete(User $user, LicenciaPersonal $licencia): bool
    {
        return $user->role?->nombre === 'DIRECTOR';
    }
}
