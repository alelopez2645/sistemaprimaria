<?php

namespace App\Http\Controllers;

use App\Models\Auditoria;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Inertia\Inertia;

class PerfilController extends Controller
{
    public function index(Request $request)
    {
        $user = $request->user()->load('role');

        return Inertia::render('Perfil/Index', [
            'auth'       => ['user' => $user],
            'twoFactor'  => [
                'habilitado' => (bool) $user->two_factor_enabled,
                'confirmado' => $user->two_factor_confirmed_at !== null,
            ],
        ]);
    }

    public function cambiarPassword(Request $request)
    {
        $request->validate([
            'current_password' => 'required|current_password',
            'password'         => 'required|min:8|confirmed',
        ], [
            'current_password.current_password' => 'La contrasena actual no es correcta.',
            'password.min'                      => 'La nueva contrasena debe tener al menos 8 caracteres.',
            'password.confirmed'                => 'Las contrasenas no coinciden.',
        ]);

        $request->user()->update([
            'password' => Hash::make($request->password),
        ]);

        Auditoria::registrar('auth', 'cambio_password', $request->user()->id);

        return back()->with('success', 'Contrasena cambiada correctamente.');
    }
}
