<?php

namespace App\Policies;

use App\Models\Documento;
use App\Models\User;

/**
 * Rol DIRECTOR   → acceso total
 * Rol SECRETARIO → puede ver, crear y editar; no puede eliminar
 * Resto          → sin acceso
 */
class DocumentoPolicy
{
    public function viewAny(User $user): bool
    {
        return in_array($user->role?->nombre, ['DIRECTOR', 'SECRETARIO', 'ADMIN_TI']);
    }

    public function view(User $user, Documento $documento): bool
    {
        return in_array($user->role?->nombre, ['DIRECTOR', 'SECRETARIO', 'ADMIN_TI']);
    }

    public function create(User $user): bool
    {
        return in_array($user->role?->nombre, ['DIRECTOR', 'SECRETARIO']);
    }

    public function update(User $user, Documento $documento): bool
    {
        // Solo puede editar el creador o el Director
        return $user->role?->nombre === 'DIRECTOR'
            || $documento->creado_por === $user->id;
    }

    public function delete(User $user, Documento $documento): bool
    {
        return $user->role?->nombre === 'DIRECTOR';
    }

    public function descargar(User $user, Documento $documento): bool
    {
        return in_array($user->role?->nombre, ['DIRECTOR', 'SECRETARIO', 'ADMIN_TI']);
    }
}
