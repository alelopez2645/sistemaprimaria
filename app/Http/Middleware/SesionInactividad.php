<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

/**
 * Cierra automáticamente la sesión del usuario si lleva más de
 * $minutosInactividad sin hacer ninguna petición.
 *
 * El valor por defecto es 10 minutos (configurable con APP_SESSION_TIMEOUT en .env).
 *
 * Registrar en bootstrap/app.php:
 *   ->withMiddleware(function (Middleware $middleware) {
 *       $middleware->web(append: [
 *           \App\Http\Middleware\SesionInactividad::class,
 *       ]);
 *   })
 */
class SesionInactividad
{
    public function handle(Request $request, Closure $next): Response
    {
        // Solo aplica a usuarios autenticados
        if (! auth()->check()) {
            return $next($request);
        }

        $minutos = (int) config('app.session_timeout', 10);
        $claveUltimaActividad = 'ultima_actividad';

        if ($request->session()->has($claveUltimaActividad)) {
            $ultimaActividad = $request->session()->get($claveUltimaActividad);

            if (now()->diffInMinutes($ultimaActividad) >= $minutos) {
                // Registrar en auditoría antes de cerrar
                try {
                    \App\Models\Auditoria::registrar('auth', 'logout_inactividad', auth()->id());
                } catch (\Throwable) {
                    // No interrumpir el logout si la auditoría falla
                }

                $request->session()->flush();
                auth()->logout();

                return redirect('/login')
                    ->with('info', "Tu sesión se cerró por inactividad ({$minutos} minutos).");
            }
        }

        // Actualizar marca de última actividad en cada request
        $request->session()->put($claveUltimaActividad, now());

        return $next($request);
    }
}