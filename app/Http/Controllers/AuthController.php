<?php

namespace App\Http\Controllers;

use App\Models\Auditoria;
use App\Models\User;
use Illuminate\Auth\Events\PasswordReset;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Password;
use Illuminate\Support\Facades\RateLimiter;
use Illuminate\Support\Str;
use Inertia\Inertia;

class AuthController extends Controller
{
    // ── Formulario de login ───────────────────────────────────────────────────

    public function loginForm()
    {
        return Inertia::render('Auth/Login', [
            // Solo se usa para precargar credenciales de prueba en el
            // formulario cuando se corre en local; en producción esto
            // debe ser false y el login queda vacío.
            'esLocal' => app()->environment('local'),
        ]);
    }

    // ── Procesar login ────────────────────────────────────────────────────────

    public function login(Request $request)
    {
        $request->validate([
            'email'    => 'required|email',
            'password' => 'required|string',
        ]);

        // Rate limiting: máx. 5 intentos por IP+email cada 60 segundos
        $throttleKey = Str::lower($request->email) . '|' . $request->ip();

        if (RateLimiter::tooManyAttempts($throttleKey, 5)) {
            $seconds = RateLimiter::availableIn($throttleKey);
            return back()->withErrors([
                'email' => "Demasiados intentos. Intentá de nuevo en {$seconds} segundos.",
            ]);
        }

        // Verificar que el usuario exista y esté activo
        $user = User::where('email', $request->email)->with('role')->first();

        if (! $user || ! $user->activo) {
            RateLimiter::hit($throttleKey, 60);
            return back()->withErrors(['email' => 'Credenciales inválidas.']);
        }

        // ── CORRECCIÓN: verificar bloqueo ANTES de intentar el login ──────────
        if ($user->bloqueado_hasta && $user->bloqueado_hasta->isFuture()) {
            $minutos = now()->diffInMinutes($user->bloqueado_hasta, true);
            return back()->withErrors([
                'email' => "Cuenta bloqueada por intentos fallidos. Disponible en {$minutos} minutos.",
            ]);
        }

        // Intentar autenticación
        if (! Auth::attempt($request->only('email', 'password'), $request->boolean('remember'))) {
            RateLimiter::hit($throttleKey, 60);

            $user->increment('intentos_fallidos');

            // Bloquear cuenta después de 10 intentos fallidos
            if ($user->fresh()->intentos_fallidos >= 10) {
                $user->update(['bloqueado_hasta' => now()->addMinutes(30)]);
            }

            return back()->withErrors(['email' => 'Credenciales inválidas.']);
        }

        // Login exitoso
        RateLimiter::clear($throttleKey);
        $request->session()->regenerate();

        $user->update([
            'ultimo_acceso'     => now(),
            'intentos_fallidos' => 0,
            'bloqueado_hasta'   => null,
        ]);

        Auditoria::registrar('auth', 'login', $user->id);

        return redirect()->intended('/dashboard');
    }

    // ── Logout ────────────────────────────────────────────────────────────────

    public function logout(Request $request)
    {
        Auditoria::registrar('auth', 'logout', auth()->id());

        Auth::logout();

        $request->session()->invalidate();
        $request->session()->regenerateToken();

        return redirect('/login');
    }

    // ── Recuperación de contraseña ────────────────────────────────────────────

    public function forgotPasswordForm()
    {
        return Inertia::render('Auth/ForgotPassword');
    }

    public function forgotPassword(Request $request)
    {
        $request->validate(['email' => 'required|email']);

        // Laravel envía el email con enlace firmado (válido 60 minutos por defecto)
        $status = Password::sendResetLink($request->only('email'));

        if ($status === Password::RESET_LINK_SENT) {
            return back()->with('success', 'Si el correo existe en el sistema, recibirás el enlace en breve.');
        }

        return back()->withErrors(['email' => __($status)]);
    }

    public function resetPasswordForm(Request $request, string $token)
    {
        return Inertia::render('Auth/ResetPassword', [
            'token' => $token,
            'email' => $request->email,
        ]);
    }

    public function resetPassword(Request $request)
    {
        $request->validate([
            'token'    => 'required',
            'email'    => 'required|email',
            'password' => 'required|min:8|confirmed',
        ]);

        $status = Password::reset(
            $request->only('email', 'password', 'password_confirmation', 'token'),
            function (User $user, string $password) {
                $user->update([
                    'password'          => Hash::make($password),
                    'intentos_fallidos' => 0,
                    'bloqueado_hasta'   => null,
                ]);
                $user->setRememberToken(Str::random(60));
                $user->save();

                event(new PasswordReset($user));
                Auditoria::registrar('auth', 'reset_password', $user->id);
            }
        );

        if ($status === Password::PASSWORD_RESET) {
            return redirect('/login')->with('success', 'Contraseña restablecida correctamente. Podés iniciar sesión.');
        }

        return back()->withErrors(['email' => __($status)]);
    }

    // ── Me (API Sanctum) ──────────────────────────────────────────────────────

    public function me(Request $request)
    {
        return response()->json([
            'user' => $request->user()->load('role'),
        ]);
    }
}