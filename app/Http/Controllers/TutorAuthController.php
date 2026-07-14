<?php

namespace App\Http\Controllers;

use App\Jobs\EnviarPushJob;
use App\Models\AsistenciaAlumno;
use App\Models\Auditoria;
use App\Models\Calificacion;
use App\Models\Comunicado;
use App\Models\ConfirmacionLectura;
use App\Models\FcmToken;
use App\Models\Inscripcion;
use App\Models\Juego;
use App\Models\Mensaje;
use App\Models\ProgresoJuego;
use App\Models\RecordPersonal;
use App\Models\Tutor;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Inertia\Inertia;

class TutorAuthController extends Controller
{
    // ═══════════════════════════════════════════════════════════
    //  AUTENTICACIÓN
    // ═══════════════════════════════════════════════════════════

    public function loginForm()
    {
        if (auth()->check() && auth()->user()->role?->nombre === 'TUTOR') {
            return redirect()->route('portal.dashboard');
        }
        return Inertia::render('Portal/TutorLogin');
    }

    public function login(Request $request)
    {
        $request->validate([
            'email'    => 'required|email',
            'password' => 'required|string',
        ]);

        if (! Auth::attempt($request->only('email', 'password'))) {
            return back()->withErrors(['email' => 'Credenciales inválidas.']);
        }

        $user = Auth::user()->load('role');

        if ($user->role?->nombre !== 'TUTOR') {
            Auth::logout();
            return back()->withErrors(['email' => 'Este acceso es exclusivo para tutores y familias.']);
        }

        if (! $user->activo) {
            Auth::logout();
            return back()->withErrors(['email' => 'Tu cuenta está desactivada. Contactá a la secretaría.']);
        }

        $request->session()->regenerate();
        Auditoria::registrar('portal_familias', 'login_tutor', $user->id);

        return redirect()->route('portal.dashboard');
    }

    public function logout(Request $request)
    {
        if ($request->filled('fcm_token')) {
            FcmToken::desactivar($request->fcm_token);
        }

        Auditoria::registrar('portal_familias', 'logout_tutor', auth()->id());
        Auth::logout();
        $request->session()->invalidate();
        $request->session()->regenerateToken();

        return redirect()->route('portal.login');
    }

    // ═══════════════════════════════════════════════════════════
    //  DASHBOARD
    // ═══════════════════════════════════════════════════════════

    public function dashboard()
    {
        $user  = auth()->user()->load('role');
        $tutor = $user->tutor;

        if (! $tutor) {
            Auth::logout();
            return redirect()->route('portal.login')
                ->withErrors(['email' => 'No se encontró el perfil de tutor.']);
        }

        return Inertia::render('Portal/Dashboard', [
            'tutor'               => $tutor->load(['alumnos.inscripciones.seccion']),
            'alumnos'             => $tutor->alumnos()->with('inscripciones.seccion')->get(),
            'comunicadosNoLeidos' => $this->contarComunicadosNoLeidos($tutor),
            'mensajesNoLeidos'    => Mensaje::recibidosPor($user->id)->noLeidos()->count(),
            'firebaseConfig'      => $this->firebaseWebConfig(),
        ]);
    }

    // ═══════════════════════════════════════════════════════════
    //  CALIFICACIONES
    // ═══════════════════════════════════════════════════════════

    public function calificacionesAlumno(Request $request, $alumnoId)
    {
        $tutor  = auth()->user()->tutor;
        $alumno = $tutor->alumnos()->find($alumnoId);
        if (! $alumno) abort(403);

        $calificaciones  = Calificacion::where('alumno_id', $alumnoId)->with('materia')->orderBy('periodo')->get();
        $numericas       = $calificaciones->where('escala', 'numerica')->pluck('calificacion')->filter();
        $promedioGeneral = $numericas->count() > 0 ? round($numericas->avg(), 2) : null;

        return Inertia::render('Portal/Calificaciones', [
            'alumno'          => $alumno->load(['inscripciones' => fn($q) => $q->where('estado', 'activa')->with('seccion')]),
            'calificaciones'  => $calificaciones,
            'promedioGeneral' => $promedioGeneral,
        ]);
    }

    // ═══════════════════════════════════════════════════════════
    //  ASISTENCIAS
    // ═══════════════════════════════════════════════════════════

    public function asistenciasAlumno(Request $request, $alumnoId)
    {
        $tutor  = auth()->user()->tutor;
        $alumno = $tutor->alumnos()->find($alumnoId);
        if (! $alumno) abort(403);

        $inscripcion = $alumno->inscripciones()->where('estado', 'activa')->with('seccion.cicloLectivo')->first();

        if (! $inscripcion) {
            return Inertia::render('Portal/Asistencias', [
                'alumno' => $alumno, 'inscripcion' => null,
                'asistencias' => [], 'estadisticas' => null, 'alerta' => null,
            ]);
        }

        $seccionId   = $inscripcion->seccion_id;
        $asistencias = AsistenciaAlumno::where('alumno_id', $alumnoId)
            ->where('seccion_id', $seccionId)->orderBy('fecha', 'desc')->get();

        $total     = $asistencias->count();
        $ausentes  = $asistencias->whereIn('estado', ['ausente_injustificado', 'ausente_justificado'])->count();
        $tardanzas = $asistencias->where('estado', 'tardanza')->count();
        $porcentaje = AsistenciaAlumno::porcentajeInasistencias($alumnoId, $seccionId);

        $umbral  = 10; $critico = 20;
        try {
            $cfg = \DB::table('configuracion_asistencia')->first();
            if ($cfg) { $umbral = $cfg->umbral_porcentaje ?? 10; $critico = $cfg->umbral_critico ?? 20; }
        } catch (\Throwable) {}

        $alerta = null;
        if ($porcentaje >= $critico) {
            $alerta = ['nivel' => 'critico', 'porcentaje' => $porcentaje, 'umbral' => $critico,
                'mensaje' => "El alumno acumula {$porcentaje}% de inasistencias (umbral crítico: {$critico}%)."];
        } elseif ($porcentaje >= $umbral) {
            $alerta = ['nivel' => 'advertencia', 'porcentaje' => $porcentaje, 'umbral' => $umbral,
                'mensaje' => "El alumno superó el {$umbral}% de inasistencias."];
        }

        return Inertia::render('Portal/Asistencias', [
            'alumno'       => $alumno,
            'inscripcion'  => $inscripcion,
            'asistencias'  => $asistencias,
            'estadisticas' => ['total' => $total, 'presentes' => $total - $ausentes - $tardanzas,
                'ausentes' => $ausentes, 'tardanzas' => $tardanzas,
                'porcentajeInasistencias' => $porcentaje, 'alerta' => $porcentaje >= $umbral, 'umbral' => $umbral],
            'alerta' => $alerta,
        ]);
    }

    // ═══════════════════════════════════════════════════════════
    //  COMUNICADOS
    // ═══════════════════════════════════════════════════════════

    public function comunicados()
    {
        $tutor        = auth()->user()->tutor;
        $alumnosIds   = $tutor->alumnos()->pluck('alumnos.id')->toArray();
        $inscripciones = Inscripcion::whereIn('alumno_id', $alumnosIds)->where('estado', 'activa')->with('seccion')->get();
        $gradosAlumnos    = $inscripciones->pluck('seccion.grado')->filter()->unique()->values()->toArray();
        $seccionesAlumnos = $inscripciones->pluck('seccion_id')->filter()->unique()->values()->toArray();

        $comunicados = Comunicado::publicados()->paraTutor($gradosAlumnos, $seccionesAlumnos)
            ->with(['autor', 'seccion'])
            ->orderByRaw("FIELD(tipo, 'urgente', 'aviso', 'circular')")
            ->orderByDesc('publicado_at')
            ->get();

        $confirmacionesTutor = ConfirmacionLectura::where('tutor_id', $tutor->id)
            ->whereIn('comunicado_id', $comunicados->pluck('id'))->get()->groupBy('comunicado_id');

        $comunicados = $comunicados->map(function ($c) use ($confirmacionesTutor, $alumnosIds) {
            $confs   = $confirmacionesTutor->get($c->id, collect());
            $pendientes = array_diff($alumnosIds, $confs->pluck('alumno_id')->toArray());
            $c->confirmaciones_tutor   = $confs;
            $c->alumno_ids_pendientes  = array_values($pendientes);
            $c->confirmado_completo    = count($pendientes) === 0;
            return $c;
        });

        return Inertia::render('Portal/Comunicados', [
            'tutor'       => $tutor,
            'comunicados' => $comunicados,
            'alumnos'     => $tutor->alumnos()->with('inscripciones.seccion')->get(),
            'noLeidos'    => $comunicados->where('confirmado_completo', false)->count(),
        ]);
    }

    public function confirmarLectura(Request $request, Comunicado $comunicado)
    {
        $request->validate(['alumno_id' => 'required|integer']);
        $tutor = auth()->user()->tutor;
        if (! $tutor->alumnos()->find($request->alumno_id)) abort(403);
        if ($comunicado->esBorrador()) abort(403);

        ConfirmacionLectura::firstOrCreate(
            ['comunicado_id' => $comunicado->id, 'tutor_id' => $tutor->id, 'alumno_id' => $request->alumno_id],
            ['confirmado_at' => now(), 'ip' => $request->ip()]
        );

        Auditoria::registrar('portal_familias', 'confirmar_lectura_comunicado', $comunicado->id);
        return back()->with('success', '¡Lectura confirmada!');
    }

    // ═══════════════════════════════════════════════════════════
    //  MENSAJERÍA
    // ═══════════════════════════════════════════════════════════

    public function mensajes()
    {
        $user  = auth()->user();
        $tutor = $user->tutor;

        return Inertia::render('Portal/Mensajes', [
            'tutor'          => $tutor,
            'recibidos'      => Mensaje::recibidosPor($user->id)->with(['emisor', 'alumno'])->orderByDesc('created_at')->get(),
            'enviados'       => Mensaje::enviadosPor($user->id)->with(['receptor', 'alumno'])->orderByDesc('created_at')->get(),
            'alumnos'        => $tutor->alumnos()->get(),
            'noLeidos'       => Mensaje::recibidosPor($user->id)->noLeidos()->count(),
            'firebaseConfig' => $this->firebaseWebConfig(),
        ]);
    }

    public function enviarMensaje(Request $request)
    {
        $request->validate([
            'asunto'    => 'required|string|max:150',
            'contenido' => 'required|string|max:5000',
            'alumno_id' => 'nullable|exists:alumnos,id',
        ]);

        $receptor = User::whereHas('role', fn($q) => $q->whereIn('nombre', ['DIRECTOR', 'SECRETARIO']))->first();
        if (! $receptor) return back()->withErrors(['contenido' => 'No hay destinatario disponible.']);

        $mensaje = Mensaje::create([
            'emisor_id'   => auth()->id(),
            'receptor_id' => $receptor->id,
            'alumno_id'   => $request->alumno_id,
            'asunto'      => $request->asunto,
            'contenido'   => $request->contenido,
        ]);

        $tokens = FcmToken::activosPara($receptor->id)->toArray();
        if (! empty($tokens)) {
            $tutor = auth()->user()->tutor;
            EnviarPushJob::dispatch($tokens, "📩 Mensaje de {$tutor->apellido}", $request->asunto, ['tipo' => 'mensaje']);
        }

        Auditoria::registrar('portal_familias', 'enviar_mensaje', $mensaje->id);
        return back()->with('success', 'Mensaje enviado a la escuela.');
    }

    public function marcarLeidoMensaje(Mensaje $mensaje)
    {
        if ($mensaje->receptor_id !== auth()->id()) abort(403);
        $mensaje->marcarLeido();
        return back();
    }

    // ═══════════════════════════════════════════════════════════
    //  JUEGOS — Etapa 4
    // ═══════════════════════════════════════════════════════════

    /**
     * Galería de juegos del portal para un alumno específico.
     * El alumno debe pertenecer al tutor autenticado.
     */
    public function galeriaJuegosPortal(Request $request, $alumnoId)
    {
        $tutor  = auth()->user()->tutor;
        $alumno = $tutor->alumnos()->find($alumnoId);

        if (! $alumno) abort(403, 'No tenés permiso para ver este alumno.');

        $inscripcion = $alumno->inscripciones()
            ->where('estado', 'activa')
            ->with('seccion.cicloLectivo')
            ->first();

        if (! $inscripcion) {
            return Inertia::render('Portal/GaleriaJuegos', [
                'tutor'    => $tutor,
                'alumno'   => $alumno,
                'seccion'  => null,
                'juegos'   => [],
                'records'  => [],
                'sesiones' => [],
                'logros'   => [],
            ]);
        }

        $seccion = $inscripcion->seccion;
        $grado   = $seccion->grado;

        $juegos = Juego::whereHas('secciones', fn($q) => $q->where('secciones.id', $seccion->id))
            ->where('grado_minimo', '<=', $grado)
            ->where('grado_maximo', '>=', $grado)
            ->where('activo', true)
            ->get();

        $records = RecordPersonal::where('alumno_id', $alumno->id)
            ->where('tipo_record', 'puntaje')
            ->pluck('valor', 'juego_id');

        $sesiones = ProgresoJuego::where('alumno_id', $alumno->id)
            ->selectRaw('juego_id, COUNT(*) as total')
            ->groupBy('juego_id')
            ->pluck('total', 'juego_id');

        $logros = $alumno->logros()->withPivot('fecha_obtencion')->get();

        return Inertia::render('Portal/GaleriaJuegos', [
            'tutor'    => $tutor,
            'alumno'   => $alumno,
            'seccion'  => $seccion,
            'juegos'   => $juegos,
            'records'  => $records,
            'sesiones' => $sesiones,
            'logros'   => $logros,
        ]);
    }

    // ═══════════════════════════════════════════════════════════
    //  FCM TOKEN
    // ═══════════════════════════════════════════════════════════

    public function registrarFcmToken(Request $request)
    {
        $request->validate(['token' => 'required|string|max:512', 'plataforma' => 'in:web,android,ios']);
        FcmToken::registrar(auth()->id(), $request->token, $request->input('plataforma', 'web'));
        return response()->json(['ok' => true]);
    }

    // ═══════════════════════════════════════════════════════════
    //  HELPERS
    // ═══════════════════════════════════════════════════════════

    private function contarComunicadosNoLeidos(Tutor $tutor): int
    {
        try {
            $alumnosIds    = $tutor->alumnos()->pluck('alumnos.id')->toArray();
            $inscripciones = Inscripcion::whereIn('alumno_id', $alumnosIds)->where('estado', 'activa')->with('seccion')->get();
            $grados        = $inscripciones->pluck('seccion.grado')->filter()->unique()->values()->toArray();
            $secciones     = $inscripciones->pluck('seccion_id')->filter()->unique()->values()->toArray();

            $total = Comunicado::publicados()->paraTutor($grados, $secciones)->count();
            if ($total === 0) return 0;

            $ids       = Comunicado::publicados()->paraTutor($grados, $secciones)->pluck('id');
            $confirmados = ConfirmacionLectura::where('tutor_id', $tutor->id)
                ->whereIn('comunicado_id', $ids)->distinct('comunicado_id')->count('comunicado_id');

            return max(0, $total - $confirmados);
        } catch (\Throwable) {
            return 0;
        }
    }

    private function firebaseWebConfig(): array
    {
        return [
            'apiKey'            => config('firebase.web.api_key'),
            'authDomain'        => config('firebase.web.auth_domain'),
            'projectId'         => config('firebase.web.project_id'),
            'storageBucket'     => config('firebase.web.storage_bucket'),
            'messagingSenderId' => config('firebase.web.messaging_sender_id'),
            'appId'             => config('firebase.web.app_id'),
            'vapidKey'          => config('firebase.web.vapid_key'),
        ];
    }
}
