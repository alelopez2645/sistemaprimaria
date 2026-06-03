<?php

namespace App\Http\Controllers;

use App\Models\AsistenciaAlumno;
use App\Models\Auditoria;
use App\Models\Inscripcion;
use App\Models\Notificacion;
use App\Models\Seccion;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;

class AsistenciaAlumnoController extends Controller
{
    /** Dashboard: secciones del día con estado de carga */
    public function dashboard()
    {
        $secciones = Seccion::with(['cicloLectivo', 'docenteTitular', 'inscripciones'])
            ->whereHas('cicloLectivo', fn($q) => $q->where('estado', 'activo'))
            ->get()
            ->map(function ($sec) {
                $total    = $sec->inscripciones->where('estado', 'activa')->count();
                $cargados = AsistenciaAlumno::where('seccion_id', $sec->id)
                    ->whereDate('fecha', today())
                    ->count();

                return [
                    'id'          => $sec->id,
                    'grado'       => $sec->grado,
                    'division'    => $sec->division,
                    'turno'       => $sec->turno,
                    'total'       => $total,
                    'cargados'    => $cargados,
                    'completo'    => $total > 0 && $cargados >= $total,
                ];
            });

        // Alertas pendientes: alumnos que superaron el umbral
        $umbral = DB::table('configuracion_asistencia')->first()->umbral_porcentaje ?? 10;
        $alertas = $this->alumnosEnUmbral($umbral);

        return Inertia::render('AsistenciaAlumnos/Dashboard', [
            'secciones' => $secciones,
            'alertas'   => $alertas,
            'umbral'    => $umbral,
            'fecha_hoy' => today()->format('Y-m-d'),
        ]);
    }

    /** Formulario de carga de asistencia para una sección y fecha */
    public function create(Request $request)
    {
        $seccionId = $request->seccion_id;
        $fecha     = $request->fecha ?? today()->format('Y-m-d');

        $secciones = Seccion::with('cicloLectivo')
            ->whereHas('cicloLectivo', fn($q) => $q->where('estado', 'activo'))
            ->get();

        $alumnos = [];
        if ($seccionId) {
            $inscripciones = Inscripcion::where('seccion_id', $seccionId)
                ->where('estado', 'activa')
                ->with('alumno')
                ->get();

            // Cargar registros ya existentes para esa fecha
            $yaRegistrados = AsistenciaAlumno::where('seccion_id', $seccionId)
                ->whereDate('fecha', $fecha)
                ->pluck('estado', 'alumno_id');

            $alumnos = $inscripciones->map(fn($insc) => [
                'id'       => $insc->alumno->id,
                'legajo'   => $insc->alumno->legajo,
                'nombre'   => $insc->alumno->nombre,
                'apellido' => $insc->alumno->apellido,
                'estado'   => $yaRegistrados[$insc->alumno->id] ?? 'presente',
            ]);
        }

        return Inertia::render('AsistenciaAlumnos/Create', [
            'secciones'  => $secciones,
            'alumnos'    => $alumnos,
            'seccion_id' => $seccionId ? (int)$seccionId : null,
            'fecha'      => $fecha,
        ]);
    }

    /** Guardar asistencia masiva de una sección */
    public function store(Request $request)
    {
        $request->validate([
            'seccion_id'           => 'required|exists:secciones,id',
            'fecha'                => 'required|date|before_or_equal:today',
            'asistencias'          => 'required|array|min:1',
            'asistencias.*.alumno_id' => 'required|exists:alumnos,id',
            'asistencias.*.estado'    => 'required|in:presente,ausente_injustificado,ausente_justificado,tardanza',
            'asistencias.*.observaciones' => 'nullable|string|max:255',
        ]);

        $umbral  = DB::table('configuracion_asistencia')->first()->umbral_porcentaje ?? 10;
        $critico = DB::table('configuracion_asistencia')->first()->umbral_critico    ?? 20;

        DB::transaction(function () use ($request, $umbral, $critico) {
            foreach ($request->asistencias as $a) {
                AsistenciaAlumno::updateOrCreate(
                    [
                        'alumno_id'  => $a['alumno_id'],
                        'seccion_id' => $request->seccion_id,
                        'fecha'      => $request->fecha,
                    ],
                    [
                        'estado'         => $a['estado'],
                        'observaciones'  => $a['observaciones'] ?? null,
                        'registrada_por' => auth()->id(),
                    ]
                );

                // Verificar umbral para ausentes
                if (in_array($a['estado'], ['ausente_injustificado', 'ausente_justificado'])) {
                    $porcentaje = AsistenciaAlumno::porcentajeInasistencias(
                        $a['alumno_id'],
                        $request->seccion_id
                    );

                    if ($porcentaje >= $umbral) {
                        $this->emitirAlertaInasistencia(
                            $a['alumno_id'],
                            $request->seccion_id,
                            $porcentaje,
                            $porcentaje >= $critico
                        );
                    }
                }
            }
        });

        Auditoria::registrar('asistencia_alumnos', 'registrar', $request->seccion_id, null, [
            'seccion_id' => $request->seccion_id,
            'fecha'      => $request->fecha,
            'total'      => count($request->asistencias),
        ]);

        return redirect('/asistencia-alumnos/dashboard')
            ->with('success', 'Asistencia registrada correctamente.');
    }

    /** Vista de reporte por alumno */
    public function reportePorAlumno(Request $request, $alumnoId)
    {
        $alumno = \App\Models\Alumno::with('inscripciones.seccion.cicloLectivo')->findOrFail($alumnoId);

        $seccionId = $request->seccion_id ?? $alumno->inscripciones->first()?->seccion_id;

        $asistencias = AsistenciaAlumno::where('alumno_id', $alumnoId)
            ->when($seccionId, fn($q) => $q->where('seccion_id', $seccionId))
            ->orderBy('fecha')
            ->get();

        $porcentaje = $seccionId
            ? AsistenciaAlumno::porcentajeInasistencias($alumnoId, $seccionId)
            : 0;

        $resumen = [
            'presente'              => $asistencias->where('estado', 'presente')->count(),
            'ausente_injustificado' => $asistencias->where('estado', 'ausente_injustificado')->count(),
            'ausente_justificado'   => $asistencias->where('estado', 'ausente_justificado')->count(),
            'tardanza'              => $asistencias->where('estado', 'tardanza')->count(),
            'porcentaje_inasistencias' => $porcentaje,
        ];

        return Inertia::render('AsistenciaAlumnos/ReportePorAlumno', [
            'alumno'      => $alumno,
            'asistencias' => $asistencias,
            'resumen'     => $resumen,
            'seccion_id'  => $seccionId,
        ]);
    }

    /** Listar todos los registros (vista admin) */
    public function index(Request $request)
    {
        $query = AsistenciaAlumno::with(['alumno', 'seccion'])
            ->orderByDesc('fecha');

        if ($request->filled('seccion_id')) $query->where('seccion_id', $request->seccion_id);
        if ($request->filled('fecha'))      $query->whereDate('fecha', $request->fecha);

        $registros = $query->paginate(25);
        $secciones = Seccion::with('cicloLectivo')
            ->whereHas('cicloLectivo', fn($q) => $q->where('estado', 'activo'))
            ->get();

        return Inertia::render('AsistenciaAlumnos/Index', [
            'registros' => $registros,
            'secciones' => $secciones,
            'filtros'   => $request->only(['seccion_id', 'fecha']),
        ]);
    }

    // ── Privados ────────────────────────────────────────────────

    private function alumnosEnUmbral(int $umbral): array
    {
        return DB::select("
            SELECT
                a.id        AS alumno_id,
                a.nombre,
                a.apellido,
                s.id        AS seccion_id,
                s.grado,
                s.division,
                COUNT(*)    AS total_dias,
                SUM(CASE WHEN aa.estado IN ('ausente_injustificado','ausente_justificado') THEN 1 ELSE 0 END) AS ausencias,
                ROUND(
                    SUM(CASE WHEN aa.estado IN ('ausente_injustificado','ausente_justificado') THEN 1 ELSE 0 END)
                    * 100.0 / COUNT(*), 1
                ) AS porcentaje
            FROM asistencia_alumnos aa
            JOIN alumnos a ON a.id = aa.alumno_id
            JOIN secciones s ON s.id = aa.seccion_id
            GROUP BY a.id, a.nombre, a.apellido, s.id, s.grado, s.division
            HAVING porcentaje >= ?
            ORDER BY porcentaje DESC
            LIMIT 50
        ", [$umbral]);
    }

    private function emitirAlertaInasistencia(int $alumnoId, int $seccionId, float $porcentaje, bool $critico): void
    {
        // Notificar a secretaría (usuarios con rol SECRETARIO o DIRECTOR)
        $receptores = User::whereHas('role', fn($q) =>
            $q->whereIn('nombre', ['SECRETARIO', 'DIRECTOR'])
        )->pluck('id');

        $tipo   = $critico ? 'urgente' : 'alerta';
        $alumno = \App\Models\Alumno::find($alumnoId);

        Notificacion::enviar(
            $receptores->toArray(),
            "Alerta de inasistencias: {$alumno->apellido}, {$alumno->nombre}",
            "El alumno {$alumno->apellido}, {$alumno->nombre} (Legajo: {$alumno->legajo}) alcanzó el {$porcentaje}% de inasistencias.",
            $tipo,
            'asistencia_alumnos',
            $alumnoId
        );
    }
}