<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Symfony\Component\HttpFoundation\Response;

/**
 * Middleware que protege las rutas del portal de familias.
 * Usa el guard 'tutor' en lugar del guard 'web' del sistema principal.
 *
 * Registrar en bootstrap/app.php:
 *   ->withMiddleware(function (Middleware $middleware) {
 *       $middleware->alias([
 *           'auth.tutor' => \App\Http\Middleware\AuthTutor::class,
 *       ]);
 *   })
 */
class AuthTutor
{
    public function handle(Request $request, Closure $next): Response
    {
        if (! Auth::guard('tutor')->check()) {
            return redirect('/portal-familias/login');
        }

        return $next($request);
    }
}
