<?php

namespace App\Http\Controllers;

use App\Models\FcmToken;
use Illuminate\Http\Request;

class FcmTokenController extends Controller
{
    /** Registrar un token FCM para el usuario autenticado (portal o sistema). */
    public function store(Request $request)
    {
        $request->validate([
            'token'      => 'required|string|max:512',
            'plataforma' => 'in:web,android,ios',
        ]);

        FcmToken::registrar(
            auth()->id(),
            $request->token,
            $request->input('plataforma', 'web')
        );

        return response()->json(['ok' => true]);
    }

    /** Desactivar token al cerrar sesión. */
    public function destroy(Request $request)
    {
        $request->validate(['token' => 'required|string|max:512']);
        FcmToken::desactivar($request->token);
        return response()->json(['ok' => true]);
    }
}
