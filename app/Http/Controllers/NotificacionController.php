<?php

namespace App\Http\Controllers;

use App\Models\Notificacion;
use App\Models\User;
use Illuminate\Http\Request;
use Inertia\Inertia;

class NotificacionController extends Controller
{
    public function index()
    {
        $notificaciones = Notificacion::with('emisor')
            ->where('receptor_id', auth()->id())
            ->orderByDesc('created_at')
            ->paginate(20);

        // Marcar como leídas las no leídas al abrir
        Notificacion::where('receptor_id', auth()->id())
            ->whereNull('leida_at')
            ->update(['leida_at' => now()]);

        return Inertia::render('Notificaciones/Index', [
            'notificaciones' => $notificaciones,
        ]);
    }

    public function create()
    {
        $usuarios = User::where('id', '!=', auth()->id())
            ->where('activo', true)
            ->orderBy('name')
            ->get(['id', 'name']);

        return Inertia::render('Notificaciones/Create', [
            'usuarios' => $usuarios,
        ]);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'receptor_id' => 'required|exists:users,id',
            'titulo'      => 'required|string|max:200',
            'mensaje'     => 'required|string|max:2000',
            'tipo'        => 'required|in:informacion,alerta,urgente',
        ]);

        Notificacion::create([
            'emisor_id'   => auth()->id(),
            'receptor_id' => $validated['receptor_id'],
            'titulo'      => $validated['titulo'],
            'mensaje'     => $validated['mensaje'],
            'tipo'        => $validated['tipo'],
        ]);

        return redirect('/notificaciones')->with('success', 'Notificación enviada correctamente.');
    }

    public function marcarLeida(Notificacion $notificacion)
    {
        if ($notificacion->receptor_id !== auth()->id()) {
            abort(403);
        }

        $notificacion->update(['leida_at' => now()]);

        return back()->with('success', 'Notificación marcada como leída.');
    }

    public function cantidadNoLeidas()
    {
        $cantidad = Notificacion::where('receptor_id', auth()->id())
            ->whereNull('leida_at')
            ->count();

        return response()->json(['cantidad' => $cantidad]);
    }
}
