<?php

namespace App\Http\Controllers;

use App\Models\Auditoria;
use App\Models\User;
use Illuminate\Http\Request;
use Inertia\Inertia;
use PragmaRX\Google2FA\Google2FA;

/**
 * Gestión de autenticación de dos factores (2FA/TOTP) con Google Authenticator.
 *
 * Requiere instalar:   composer require pragmarx/google2fa-laravel
 * Y opcionalmente:     composer require bacon/bacon-qr-code
 *
 * Columnas necesarias en users (ya deben estar en la BD, ver migración):
 *   - two_factor_secret       string nullable
 *   - two_factor_enabled      boolean default false
 *   - two_factor_confirmed_at timestamp nullable
 *
 * Flujo:
 *   1. Usuario va a Perfil → Seguridad → "Activar 2FA"
 *   2. Se genera un secret y se muestra el QR
 *   3. El usuario escanea con Google Authenticator y confirma con un código
 *   4. A partir de ahí, en cada login se pide el código TOTP
 */
class TwoFactorController extends Controller
{
    private Google2FA $google2fa;

    public function __construct()
    {
        $this->google2fa = new Google2FA();
    }

    // ── Mostrar estado actual del 2FA ─────────────────────────────────────────

    public function show(Request $request)
    {
        $user = $request->user();

        return Inertia::render('Auth/TwoFactor/Show', [
            'habilitado'   => (bool) $user->two_factor_enabled,
            'confirmado'   => $user->two_factor_confirmed_at !== null,
        ]);
    }

    // ── Paso 1: generar secret y mostrar QR ──────────────────────────────────

    public function setup(Request $request)
    {
        $user = $request->user();

        // Verificar que el usuario tenga permiso para usar 2FA
        $this->authorize2FA($user);

        // Generar nuevo secret si no tiene uno pendiente
        if (! $user->two_factor_secret) {
            $secret = $this->google2fa->generateSecretKey();
            $user->update([
                'two_factor_secret'       => encrypt($secret),
                'two_factor_enabled'      => false,
                'two_factor_confirmed_at' => null,
            ]);
        }

        $secret   = decrypt($user->two_factor_secret);
        $qrCodeUrl = $this->google2fa->getQRCodeUrl(
            config('app.name'),
            $user->email,
            $secret
        );

        return Inertia::render('Auth/TwoFactor/Setup', [
            'qrCodeUrl'    => $qrCodeUrl,
            'secret'       => $secret,
        ]);
    }

    // ── Paso 2: confirmar con código TOTP ─────────────────────────────────────

    public function confirm(Request $request)
    {
        $request->validate([
            'code' => 'required|string|digits:6',
        ]);

        $user   = $request->user();
        $secret = decrypt($user->two_factor_secret);

        $valido = $this->google2fa->verifyKey($secret, $request->code);

        if (! $valido) {
            return back()->withErrors(['code' => 'Código incorrecto. Revisá la hora de tu dispositivo.']);
        }

        $user->update([
            'two_factor_enabled'      => true,
            'two_factor_confirmed_at' => now(),
        ]);

        Auditoria::registrar('auth', '2fa_activado', $user->id);

        return redirect()->route('perfil.seguridad')
            ->with('success', 'Autenticación de dos factores activada correctamente.');
    }

    // ── Desactivar 2FA ────────────────────────────────────────────────────────

    public function disable(Request $request)
    {
        $request->validate([
            'password' => 'required|current_password',
        ]);

        $user = $request->user();

        $user->update([
            'two_factor_secret'       => null,
            'two_factor_enabled'      => false,
            'two_factor_confirmed_at' => null,
        ]);

        Auditoria::registrar('auth', '2fa_desactivado', $user->id);

        return redirect()->route('perfil.seguridad')
            ->with('success', '2FA desactivado.');
    }

    // ── Mostrar formulario de verificación (después del login) ───────────────

    public function challengeForm()
    {
        // Solo si la sesión tiene el flag de 2FA pendiente
        if (! session()->has('2fa_user_id')) {
            return redirect('/login');
        }

        return Inertia::render('Auth/TwoFactor/Challenge');
    }

    // ── Verificar código TOTP al iniciar sesión ───────────────────────────────

    public function challenge(Request $request)
    {
        $request->validate([
            'code' => 'required|string',
        ]);

        $userId = session()->get('2fa_user_id');

        if (! $userId) {
            return redirect('/login');
        }

        $user   = User::findOrFail($userId);
        $secret = decrypt($user->two_factor_secret);

        // Admitir código TOTP (6 dígitos) y códigos de recuperación de 8 chars
        $codigolimpio = str_replace(' ', '', $request->code);
        $valido       = $this->google2fa->verifyKey($secret, $codigolimpio);

        if (! $valido) {
            return back()->withErrors(['code' => 'Código incorrecto.']);
        }

        // Completar el login
        auth()->loginUsingId($userId);
        session()->forget('2fa_user_id');
        $request->session()->regenerate();

        $user->update(['ultimo_acceso' => now()]);
        Auditoria::registrar('auth', 'login_2fa', $user->id);

        return redirect()->intended('/dashboard');
    }

    // ── Helper ────────────────────────────────────────────────────────────────

    private function authorize2FA(User $user): void
    {
        $rolesPermitidos = ['DIRECTOR', 'SECRETARIO', 'ADMIN_TI'];

        if (! in_array($user->role?->nombre, $rolesPermitidos)) {
            abort(403, 'El 2FA solo está disponible para directivos y secretarios.');
        }
    }
}