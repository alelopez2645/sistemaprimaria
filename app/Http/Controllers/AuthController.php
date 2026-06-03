<?php

namespace App\Http\Controllers;

use App\Models\Auditoria;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\RateLimiter;
use Illuminate\Support\Str;
use Inertia\Inertia;

class AuthController extends Controller
{
    /**
     * Mostrar formulario de login.
     */
    public function loginForm()
    {
        return Inertia::render('Auth/Login');
    }

    /**
     * Procesar login con sesión web (compatible con Inertia).
     *
     * CAMBIO PRINCIPAL: se usa Auth::attempt() + sesión web en lugar de
     * auth()->login() manual. Las rutas protegidas deben usar middleware
     * 'auth' (no 'auth:sanctum') para Inertia con sesión.
     */
    public function login(Request $request)
    {
        $request->validate([
            'email'    => 'required|email',
            'password' => 'required|string',
        ]);

        // ── Rate limiting: máx. 5 intentos por IP+email cada 60 segundos ──
        $throttleKey = Str::lower($request->email) . '|' . $request->ip();

        if (RateLimiter::tooManyAttempts($throttleKey, 5)) {
            $seconds = RateLimiter::availableIn($throttleKey);
            return back()->withErrors([
                'email' => "Demasiados intentos. Intentá de nuevo en {$seconds} segundos.",
            ]);
        }

        // ── Verificar que el usuario exista y esté activo ──
        $user = User::where('email', $request->email)->with('role')->first();

        if (! $user || ! $user->activo) {
            RateLimiter::hit($throttleKey, 60);
            return back()->withErrors(['email' => 'Credenciales inválidas.']);
        }

        // ── Intentar autenticación ──
        if (! Auth::attempt($request->only('email', 'password'), $request->boolean('remember'))) {
            RateLimiter::hit($throttleKey, 60);

            // Incrementar intentos fallidos en el modelo
            $user->increment('intentos_fallidos');

            // Bloquear cuenta después de 10 intentos fallidos
            if ($user->intentos_fallidos >= 10) {
                $user->update(['bloqueado_hasta' => now()->addMinutes(30)]);
            }

            return back()->withErrors(['email' => 'Credenciales inválidas.']);
        }

        // ── Login exitoso ──
        RateLimiter::clear($throttleKey);
        $request->session()->regenerate();

        $user->update([
            'ultimo_acceso'     => now(),
            'intentos_fallidos' => 0,
            'bloqueado_hasta'   => null,
        ]);

        // Registrar en auditoría
        Auditoria::registrar('auth', 'login', $user->id);

        return redirect()->intended('/dashboard');
    }

    /**
     * Cerrar sesión de forma segura.
     *
     * CORRECCIÓN: antes llamaba a currentAccessToken()->delete() que rompe
     * con sesión web. Ahora invalida correctamente la sesión.
     */
    public function logout(Request $request)
    {
        Auditoria::registrar('auth', 'logout', auth()->id());

        Auth::logout();

        $request->session()->invalidate();
        $request->session()->regenerateToken();

        return redirect('/login');
    }

    /**
     * Devolver el usuario autenticado (para el endpoint API /api/v1/auth/me).
     */
    public function me(Request $request)
    {
        return response()->json([
            'user' => $request->user()->load('role'),
        ]);
    }
}
