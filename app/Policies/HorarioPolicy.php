<?php

namespace App\Policies;

use App\Models\Horario;
use App\Models\User;

class HorarioPolicy
{
    /**
     * Ver el horario (grilla semanal de una sección o de un docente).
     * Todo el staff necesita consultarlo, incluido el Docente para saber
     * cuándo y dónde tiene clase.
     */
    public function viewAny(User $user): bool
    {
        return in_array($user->role?->nombre, ['DIRECTOR', 'SECRETARIO', 'DOCENTE', 'ADMIN_TI']);
    }

    public function view(User $user, Horario $horario): bool
    {
        return $this->viewAny($user);
    }

    /**
     * Armar/editar el horario es una tarea administrativa: Director y Secretario.
     */
    public function create(User $user): bool
    {
        return in_array($user->role?->nombre, ['DIRECTOR', 'SECRETARIO']);
    }

    public function update(User $user, Horario $horario): bool
    {
        return $this->create($user);
    }

    public function delete(User $user, Horario $horario): bool
    {
        return $this->create($user);
    }
}
