<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

/**
 * Middleware para rutas del portal de familias.
 *
 * El tutor se autentica como User (con role->nombre = 'TUTOR').
 * No usa un guard separado ni el modelo Tutor como Authenticatable.
 *
 * Sin autenticar → redirige a /login.
 * Autenticado como User pero con rol distinto a TUTOR → 403.
 */
class EsTutor
{
    public function handle(Request $request, Closure $next): Response
    {
        if (! auth()->check()) {
            return redirect('/login');
        }

        $user = auth()->user();

        // Verificar que sea un User con rol TUTOR
        if ($user->role?->nombre !== 'TUTOR') {
            abort(403, 'Esta sección es exclusiva para tutores y familias.');
        }

        return $next($request);
    }
}
