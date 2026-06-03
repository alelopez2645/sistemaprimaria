<?php

namespace App\Policies;

use App\Models\Personal;
use App\Models\User;

/**
 * Reglas de autorización para el módulo de Personal.
 *
 * Rol DIRECTOR  → acceso total
 * Rol SECRETARIO → puede ver, crear y editar; no puede eliminar/desactivar
 * Resto          → sin acceso
 */
class PersonalPolicy
{
    // Ver listado
    public function viewAny(User $user): bool
    {
        return in_array($user->role?->nombre, ['DIRECTOR', 'SECRETARIO', 'ADMIN_TI']);
    }

    // Ver detalle de un empleado
    public function view(User $user, Personal $personal): bool
    {
        return in_array($user->role?->nombre, ['DIRECTOR', 'SECRETARIO', 'ADMIN_TI']);
    }

    // Crear nuevo personal
    public function create(User $user): bool
    {
        return in_array($user->role?->nombre, ['DIRECTOR', 'SECRETARIO']);
    }

    // Editar personal
    public function update(User $user, Personal $personal): bool
    {
        return in_array($user->role?->nombre, ['DIRECTOR', 'SECRETARIO']);
    }

    // Desactivar personal (soft-delete lógico)
    public function delete(User $user, Personal $personal): bool
    {
        return $user->role?->nombre === 'DIRECTOR';
    }
}
