<?php

namespace App\Policies;

use App\Models\CicloLectivo;
use App\Models\User;

class CicloLectivoPolicy
{
    /**
     * Ver el listado de ciclos lectivos.
     * Todo el staff necesita saber en qué año lectivo y período está el sistema.
     */
    public function viewAny(User $user): bool
    {
        return in_array($user->role?->nombre, ['DIRECTOR', 'SECRETARIO', 'DOCENTE', 'ADMIN_TI']);
    }

    /**
     * Ver el detalle de un ciclo lectivo puntual.
     */
    public function view(User $user, CicloLectivo $cicloLectivo): bool
    {
        return $this->viewAny($user);
    }

    /**
     * Crear un nuevo ciclo lectivo (alta del año).
     * A pedido: solo el Director administra ciclos lectivos, ni siquiera Admin TI.
     */
    public function create(User $user): bool
    {
        return $user->role?->nombre === 'DIRECTOR';
    }

    /**
     * Cerrar/reabrir el ciclo o un período puntual.
     * Es la ability que usa el controller en cerrar(), cerrarPeriodo() y reabrirPeriodo().
     * Se restringe al Director: es una decisión institucional (requerimiento DGE),
     * no una tarea administrativa delegable.
     */
    public function update(User $user, CicloLectivo $cicloLectivo): bool
    {
        return $user->role?->nombre === 'DIRECTOR';
    }

    /**
     * No hay ruta de eliminación expuesta hoy, pero se define por consistencia
     * con el resto de las policies del sistema.
     */
    public function delete(User $user, CicloLectivo $cicloLectivo): bool
    {
        return $user->role?->nombre === 'DIRECTOR';
    }
}
