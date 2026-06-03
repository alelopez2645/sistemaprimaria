<?php

namespace App\Http\Controllers;

use App\Models\AsistenciaAlumno;
use App\Models\Auditoria;
use App\Models\Tutor;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Inertia\Inertia;

class TutorAuthController extends Controller
{
    public function loginForm()
    {
        return Inertia::render('Portal/TutorLogin');
    }

    public function login(Request $request)
    {
        $request->validate([
            'email'    => 'required|email',
            'password' => 'required|min:6',
        ]);

        if (! Auth::attempt($request->only('email', 'password'), true)) {
            return back()->withErrors(['email' => 'Las credenciales no son válidas.']);
        }

        $user = Auth::user()->load('role');

        // Solo tutores pueden acceder al portal de familias
        if ($user->role->nombre !== 'TUTOR') {
            Auth::logout();
            return back()->withErrors(['email' => 'Este acceso es exclusivo para tutores/familias.']);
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
        Auditoria::registrar('portal_familias', 'logout_tutor', auth()->id());

        Auth::logout();
        $request->session()->invalidate();
        $request->session()->regenerateToken();

        return redirect()->route('portal.login');
    }

    public function dashboard()
    {
        $user = auth()->user()->load('role');

        // Verificar que el usuario logueado sigue siendo tutor
        if ($user->role->nombre !== 'TUTOR') {
            Auth::logout();
            return redirect()->route('portal.login');
        }

        $tutor = $user->tutor;

        if (! $tutor) {
            Auth::logout();
            return redirect()->route('portal.login')
                ->withErrors(['email' => 'No se encontró el perfil de tutor. Contactá a la secretaría.']);
        }

        return Inertia::render('Portal/Dashboard', [
            'tutor' => $tutor->load('alumnos.inscripciones.seccion.cicloLectivo'),
        ]);
    }

    /**
     * Calificaciones de un alumno del tutor, agrupadas por trimestre.
     */
    public function calificacionesAlumno($alumnoId)
    {
        $tutor  = auth()->user()->tutor;
        $alumno = $tutor->alumnos()->find($alumnoId);

        if (! $alumno) {
            abort(403, 'No tenés permiso para ver este alumno.');
        }

        $calificaciones = $alumno->calificaciones()
            ->with('materia', 'seccion.cicloLectivo')
            ->orderBy('trimestre')
            ->get()
            ->groupBy('trimestre');

        // Calcular promedio general
        $promedioGeneral = $alumno->calificaciones()->avg('nota');

        return Inertia::render('Portal/Calificaciones', [
            'alumno'         => $alumno,
            'calificaciones' => $calificaciones,
            'promedioGeneral'=> $promedioGeneral ? round($promedioGeneral, 2) : null,
        ]);
    }

    /**
     * Asistencias de un alumno del tutor.
     *
     * CORRECCIÓN: implementación completa. Antes devolvía [] con un comentario
     * "Por ahora". Ahora consulta asistencia_alumnos, calcula estadísticas y
     * devuelve alertas si el alumno superó el umbral de inasistencias.
     */
    public function asistenciasAlumno($alumnoId)
    {
        $tutor  = auth()->user()->tutor;
        $alumno = $tutor->alumnos()->find($alumnoId);

        if (! $alumno) {
            abort(403, 'No tenés permiso para ver este alumno.');
        }

        // Inscripción activa para filtrar las asistencias del ciclo en curso
        $inscripcion = $alumno->inscripciones()
            ->where('estado', 'activa')
            ->with('seccion.cicloLectivo')
            ->first();

        if (! $inscripcion) {
            return Inertia::render('Portal/Asistencias', [
                'alumno'      => $alumno,
                'asistencias' => [],
                'estadisticas'=> null,
                'alerta'      => null,
            ]);
        }

        // Asistencias del ciclo lectivo activo
        $asistencias = AsistenciaAlumno::where('alumno_id', $alumnoId)
            ->where('seccion_id', $inscripcion->seccion_id)
            ->orderBy('fecha', 'desc')
            ->get();

        // ── Estadísticas ─────────────────────────────────────────────────────
        $total          = $asistencias->count();
        $presentes      = $asistencias->where('estado', 'presente')->count();
        $ausentes       = $asistencias->where('estado', 'ausente')->count();
        $justificadas   = $asistencias->where('estado', 'ausente_justificado')->count();
        $tardanzas      = $asistencias->where('estado', 'tardanza')->count();

        $porcentajeInasistencias = $total > 0
            ? round(($ausentes / $total) * 100, 2)
            : 0;

        // Umbral de alerta desde configuración (con fallback seguro)
        $config = \DB::table('configuracion_asistencia')->first();
        $umbralAlerta   = $config->umbral_porcentaje ?? 10;
        $umbralCritico  = $config->umbral_critico    ?? 20;

        // Nivel de alerta para el tutor
        $alerta = null;
        if ($porcentajeInasistencias >= $umbralCritico) {
            $alerta = [
                'nivel'   => 'critico',
                'mensaje' => "⚠ Tu hijo/a acumula {$porcentajeInasistencias}% de inasistencias. "
                           . "Comunicate con la secretaría a la brevedad.",
            ];
        } elseif ($porcentajeInasistencias >= $umbralAlerta) {
            $alerta = [
                'nivel'   => 'advertencia',
                'mensaje' => "Tu hijo/a superó el {$umbralAlerta}% de inasistencias "
                           . "({$porcentajeInasistencias}%). Tené en cuenta el reglamento escolar.",
            ];
        }

        return Inertia::render('Portal/Asistencias', [
            'alumno'      => $alumno,
            'inscripcion' => $inscripcion,
            'asistencias' => $asistencias,
            'estadisticas'=> [
                'total'                  => $total,
                'presentes'              => $presentes,
                'ausentes'               => $ausentes,
                'justificadas'           => $justificadas,
                'tardanzas'              => $tardanzas,
                'porcentajeInasistencias'=> $porcentajeInasistencias,
            ],
            'alerta' => $alerta,
        ]);
    }
}