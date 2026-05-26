<?php

namespace App\Http\Controllers;

use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Inertia\Inertia;

class AuthController extends Controller
{
    // Mostrar formulario de login
    public function loginForm()
    {
        return Inertia::render('Auth/Login');
    }

    // Procesar login
    public function login(Request $request)
    {
        $credentials = $request->validate([
            'email' => 'required|email',
            'password' => 'required|string',
        ]);

        $user = User::where('email', $credentials['email'])
            ->with('role')
            ->first();

        if (!$user || !Hash::check($credentials['password'], $user->password)) {
            return back()->withErrors(['email' => 'Credenciales inválidas.']);
        }

        if (!$user->activo) {
            return back()->withErrors(['email' => 'Cuenta desactivada.']);
        }

        // Autenticar al usuario
        auth()->login($user, true);

        // Actualizar último acceso
        $user->update(['ultimo_acceso' => now()]);

        // Usar location para redireccionar con Inertia
        return redirect('/dashboard');
    }

    // Obtener usuario autenticado
    public function me(Request $request)
    {
        return response()->json([
            'user' => $request->user()->load('role'),
        ]);
    }

    // Logout
    public function logout(Request $request)
    {
        $request->user()->currentAccessToken()->delete();
        
        return redirect('/')
            ->cookie('auth_token', '', -1); // Eliminar cookie
    }
}