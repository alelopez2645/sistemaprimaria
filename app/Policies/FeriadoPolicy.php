<?php

namespace App\Policies;

use App\Models\Feriado;
use App\Models\User;

class FeriadoPolicy
{
    public function viewAny(User $user): bool
    {
        return in_array($user->role?->nombre, ['DIRECTOR', 'SECRETARIO', 'ADMIN_TI']);
    }

    public function create(User $user): bool
    {
        return in_array($user->role?->nombre, ['DIRECTOR', 'SECRETARIO']);
    }

    public function delete(User $user, Feriado $feriado): bool
    {
        return in_array($user->role?->nombre, ['DIRECTOR', 'SECRETARIO']);
    }
}
