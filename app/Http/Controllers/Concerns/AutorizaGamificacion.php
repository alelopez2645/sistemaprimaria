<?php

namespace App\Http\Controllers\Concerns;

use App\Models\Alumno;
use App\Models\Seccion;
use Symfony\Component\HttpKernel\Exception\HttpException;

/**
 * Centraliza las reglas de autorización del módulo de Gamificación.
 *
 * Roles y qué pueden hacer:
 *  - ALUMNO           → solo puede ver/jugar/reportar SU PROPIO progreso.
 *  - DOCENTE           → solo alumnos de secciones donde es docente titular.
 *  - DIRECTOR/ADMIN_TI/SECRETARIO → acceso a cualquier alumno (supervisión).
 *  - TUTOR             → no usa estas rutas internas (tiene su propio flujo
 *                         en TutorAuthController, ya validado allí).
 */
trait AutorizaGamificacion
{
    /**
     * Roles con visibilidad total sobre cualquier alumno.
     */
    private function rolesSupervisores(): array
    {
        return ['DIRECTOR', 'ADMIN_TI', 'SECRETARIO'];
    }

    /**
     * Verifica que el usuario autenticado pueda ver/jugar/reportar
     * el progreso del $alumno indicado. Aborta con 403 si no corresponde.
     *
     * Nota: los alumnos NO tienen acceso directo a estas rutas internas.
     * Su acceso a la zona de juegos es siempre a través del tutor, por el
     * portal de familias (ver TutorAuthController::galeriaJuegosPortal),
     * que ya valida ahí mismo que el alumno pertenezca a ese tutor.
     */
    private function autorizarAccesoAAlumno(Alumno $alumno): void
    {
        $user = auth()->user();
        $rol  = $user->role->nombre ?? null;

        if (in_array($rol, $this->rolesSupervisores(), true)) {
            return;
        }

        if ($rol === 'DOCENTE') {
            $personal = $user->personal;

            if (! $personal) {
                abort(403, 'Tu usuario docente no tiene un legajo de personal asociado.');
            }

            $esDeSuSeccion = $alumno->inscripciones()
                ->whereHas('seccion', fn ($q) => $q->where('docente_titular_id', $personal->id))
                ->exists();

            if ($esDeSuSeccion) {
                return;
            }

            abort(403, 'Este alumno no pertenece a ninguna de tus secciones.');
        }

        abort(403, 'No tenés permiso para acceder a la zona de juegos.');
    }

    /**
     * Verifica que el usuario autenticado pueda gestionar (habilitar/
     * deshabilitar juegos, ver panel) de la $seccion indicada.
     */
    private function autorizarAccesoASeccion(Seccion $seccion): void
    {
        $user = auth()->user();
        $rol  = $user->role->nombre ?? null;

        if (in_array($rol, $this->rolesSupervisores(), true)) {
            return;
        }

        if ($rol === 'DOCENTE') {
            $personal = $user->personal;

            if ($personal && $seccion->docente_titular_id === $personal->id) {
                return;
            }

            abort(403, 'No tenés permiso para gestionar juegos en esta sección.');
        }

        abort(403, 'No tenés permiso para gestionar juegos.');
    }

    /**
     * Exige que el usuario autenticado tenga alguno de los roles indicados.
     */
    private function exigirRol(array $rolesPermitidos): void
    {
        $rol = auth()->user()->role->nombre ?? null;

        if (! in_array($rol, $rolesPermitidos, true)) {
            abort(403, 'No tenés permiso para acceder a esta sección.');
        }
    }
}
