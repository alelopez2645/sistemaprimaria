<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class SoloAdminDirector
{
    /**
     * Solo permiten acceso a usuarios con rol DIRECTOR o ADMIN_TI.
     * Se aplica a rutas sensibles como Backup y Auditoría.
     */
    public function handle(Request $request, Closure $next): Response
    {
        $user = auth()->user();

        if (!$user || !$user->role) {
            abort(403, 'Acceso denegado.');
        }

        $rolesPermitidos = ['DIRECTOR', 'ADMIN_TI'];

        if (!in_array($user->role->nombre, $rolesPermitidos)) {
            // Si viene de Inertia, devolver error con la UI intacta
            if ($request->header('X-Inertia')) {
                return back()->with('error', 'No tenés permisos para acceder a esta sección.');
            }

            abort(403, 'No tenés permisos para acceder a esta sección.');
        }

        return $next($request);
    }
}
