<?php

namespace App\Policies;

use App\Models\Seccion;
use App\Models\User;

class SeccionPolicy
{
    public function view(User $user, Seccion $seccion): bool
    {
        return in_array($user->role?->nombre, ['DIRECTOR', 'SECRETARIO', 'DOCENTE', 'ADMIN_TI']);
    }

    public function create(User $user): bool
    {
        return in_array($user->role?->nombre, ['DIRECTOR', 'SECRETARIO']);
    }

    public function update(User $user, Seccion $seccion): bool
    {
        return in_array($user->role?->nombre, ['DIRECTOR', 'SECRETARIO']);
    }

    public function delete(User $user, Seccion $seccion): bool
    {
        // Director y Secretario pueden eliminar secciones
        return in_array($user->role?->nombre, ['DIRECTOR', 'SECRETARIO']);
    }

    public function viewAny(User $user): bool
    {
        return in_array($user->role?->nombre, ['DIRECTOR', 'SECRETARIO', 'DOCENTE', 'ADMIN_TI']);
    }
}
