<?php

namespace App\Policies;

use App\Models\Materia;
use App\Models\User;

class MateriaPolicy
{
    public function viewAny(User $user): bool
    {
        return in_array($user->role?->nombre, ['DIRECTOR', 'SECRETARIO', 'DOCENTE', 'ADMIN_TI']);
    }

    public function view(User $user, Materia $materia): bool
    {
        return $this->viewAny($user);
    }

    public function create(User $user): bool
    {
        return in_array($user->role?->nombre, ['DIRECTOR', 'SECRETARIO']);
    }

    public function update(User $user, Materia $materia): bool
    {
        return $this->create($user);
    }

    public function delete(User $user, Materia $materia): bool
    {
        return $this->create($user);
    }
}
