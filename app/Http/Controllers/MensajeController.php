<?php

namespace App\Http\Controllers;

use App\Http\Requests\StoreMensajeRequest;
use App\Jobs\EnviarPushJob;
use App\Models\Alumno;
use App\Models\Auditoria;
use App\Models\FcmToken;
use App\Models\Mensaje;
use App\Models\User;
use Illuminate\Http\Request;
use Inertia\Inertia;

class MensajeController extends Controller
{
    // ── Bandeja de entrada del personal ──────────────────────────────────────

    public function index(Request $request)
    {
        $userId = auth()->id();

        $recibidos = Mensaje::recibidosPor($userId)
            ->with(['emisor.role', 'alumno'])
            ->orderByDesc('created_at')
            ->paginate(20, ['*'], 'page_recibidos');

        $enviados = Mensaje::enviadosPor($userId)
            ->with(['receptor.role', 'alumno'])
            ->orderByDesc('created_at')
            ->paginate(20, ['*'], 'page_enviados');

        // Para redactar: tutores activos con sus hijos
        $tutores = User::whereHas('role', fn($q) => $q->where('nombre', 'TUTOR'))
            ->where('activo', true)
            ->with(['tutor.alumnos'])
            ->get()
            ->map(fn($u) => [
                'id'      => $u->id,
                'nombre'  => $u->tutor?->apellido . ', ' . $u->tutor?->nombre,
                'alumnos' => $u->tutor?->alumnos?->map(fn($a) => [
                    'id'     => $a->id,
                    'nombre' => "{$a->apellido}, {$a->nombre}",
                ]) ?? [],
            ]);

        return Inertia::render('Mensajes/Index', [
            'recibidos'   => $recibidos,
            'enviados'    => $enviados,
            'tutores'     => $tutores,
            'noLeidos'    => Mensaje::recibidosPor($userId)->noLeidos()->count(),
        ]);
    }

    // ── Enviar mensaje a un tutor ─────────────────────────────────────────────

    public function store(StoreMensajeRequest $request)
    {
        $mensaje = Mensaje::create([
            'emisor_id'   => auth()->id(),
            'receptor_id' => $request->receptor_id,
            'alumno_id'   => $request->alumno_id,
            'asunto'      => $request->asunto,
            'contenido'   => $request->contenido,
        ]);

        Auditoria::registrar('mensajes', 'enviar_mensaje', $mensaje->id);

        // Push al receptor si tiene tokens FCM
        $tokens = FcmToken::activosPara($request->receptor_id)->toArray();
        if (! empty($tokens)) {
            $emisorNombre = auth()->user()->personal?->apellido ?? auth()->user()->name;
            EnviarPushJob::dispatch(
                $tokens,
                "📩 Nuevo mensaje de {$emisorNombre}",
                $request->asunto,
                ['mensaje_id' => (string) $mensaje->id, 'tipo' => 'mensaje']
            );
        }

        return back()->with('success', 'Mensaje enviado.');
    }

    // ── Ver mensaje (marca como leído si soy el receptor) ────────────────────

    public function show(Mensaje $mensaje)
    {
        $userId = auth()->id();

        if ($mensaje->emisor_id !== $userId && $mensaje->receptor_id !== $userId) {
            abort(403);
        }

        if ($mensaje->receptor_id === $userId) {
            $mensaje->marcarLeido();
        }

        $mensaje->load(['emisor.role', 'receptor.role', 'alumno']);

        // Preparar datos para respuesta rápida
        $tutores = [];
        if (in_array(auth()->user()->role?->nombre, ['DIRECTOR', 'SECRETARIO', 'DOCENTE'])) {
            $tutores = User::whereHas('role', fn($q) => $q->where('nombre', 'TUTOR'))
                ->where('activo', true)
                ->with('tutor')
                ->get()
                ->map(fn($u) => [
                    'id'     => $u->id,
                    'nombre' => $u->tutor?->apellido . ', ' . $u->tutor?->nombre,
                ]);
        }

        return Inertia::render('Mensajes/Show', [
            'mensaje' => $mensaje,
            'tutores' => $tutores,
        ]);
    }
}
