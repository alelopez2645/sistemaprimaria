<?php

namespace App\Http\Controllers;

use App\Models\Alumno;
use App\Models\AsistenciaAlumno;
use App\Models\Boletin;
use App\Models\Calificacion;
use App\Models\CicloLectivo;
use App\Models\Inscripcion;
use App\Models\Seccion;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;

/**
 * DashboardEducativoController — VERSIÓN CORREGIDA
 * -------------------------------------------------
 * Cambios respecto a la versión original:
 *  1. `trimestre` reemplazado por `periodo` en todas las queries.
 *  2. Las queries de distribución y promedio excluyen calificaciones
 *     conceptuales (solo numéricas tienen avg significativo).
 *  3. Se pasa `periodos` al frontend para que muestre etiquetas legibles.
 *  4. Se agrega KPI de ciclos con períodos parcialmente cerrados.
 */
class DashboardEducativoController extends Controller
{
    public function index()
    {
        // ── KPI: alumnos ─────────────────────────────────────────────────────
        $totalAlumnos = Alumno::where('activo', true)->count();

        $alumnosInscritos = Inscripcion::where('estado', 'activa')
            ->whereHas('seccion.cicloLectivo', fn($q) => $q->where('estado', 'activo'))
            ->distinct('alumno_id')
            ->count('alumno_id');

        // ── KPI: inasistencias ───────────────────────────────────────────────
        $umbral = DB::table('configuracion_asistencia')->value('umbral_porcentaje') ?? 10;

        $alumnosEnAlerta = DB::select("
            SELECT COUNT(DISTINCT alumno_id) AS cantidad
            FROM (
                SELECT alumno_id,
                    ROUND(SUM(CASE WHEN estado IN ('ausente_injustificado','ausente_justificado') THEN 1 ELSE 0 END) * 100.0 / COUNT(*), 1) AS pct
                FROM asistencia_alumnos
                GROUP BY alumno_id, seccion_id
                HAVING pct >= ?
            ) sub
        ", [$umbral]);
        $alumnosEnAlerta = $alumnosEnAlerta[0]->cantidad ?? 0;

        // ── KPI: secciones sin asistencia hoy ────────────────────────────────
        $seccionesHoy = Seccion::whereHas('cicloLectivo', fn($q) => $q->where('estado', 'activo'))
            ->withCount(['inscripciones as activas' => fn($q) => $q->where('estado', 'activa')])
            ->get();

        $sinAsistenciaHoy = $seccionesHoy->filter(function ($sec) {
            $cargados = AsistenciaAlumno::where('seccion_id', $sec->id)
                ->whereDate('fecha', today())->count();
            return $sec->activas > 0 && $cargados === 0;
        })->count();

        // ── Promedios por sección (solo calificaciones numéricas) ─────────────
        $promediosPorSeccion = DB::select("
            SELECT
                CONCAT(s.grado, '° ', s.division) AS seccion,
                s.turno,
                ROUND(AVG(c.calificacion), 2) AS promedio,
                COUNT(DISTINCT c.alumno_id) AS alumnos
            FROM calificaciones c
            JOIN secciones s ON s.id = c.seccion_id
            JOIN ciclos_lectivos cl ON cl.id = s.ciclo_lectivo_id
            WHERE cl.estado = 'activo'
              AND c.escala = 'numerica'
              AND c.calificacion IS NOT NULL
            GROUP BY s.id, s.grado, s.division, s.turno
            ORDER BY s.grado, s.division
        ");

        // ── % aprobados por período (boletines, ciclo activo) ─────────────────
        $aprobadosPorPeriodo = Boletin::whereHas(
                'seccion.cicloLectivo', fn($q) => $q->where('estado', 'activo')
            )
            ->select(
                'periodo',
                DB::raw('COUNT(*) as total'),
                DB::raw('SUM(aprobado) as aprobados')
            )
            ->groupBy('periodo')
            ->orderBy('periodo')
            ->get()
            ->map(fn($b) => [
                'periodo'    => $b->periodo,
                'label'      => CicloLectivo::labelPeriodo($b->periodo),
                'total'      => $b->total,
                'aprobados'  => $b->aprobados,
                'porcentaje' => $b->total > 0 ? round(($b->aprobados / $b->total) * 100, 1) : 0,
            ]);

        // ── Distribución de calificaciones (solo numéricas) ───────────────────
        $distribucion = Calificacion::whereHas(
                'seccion.cicloLectivo', fn($q) => $q->where('estado', 'activo')
            )
            ->where('escala', 'numerica')
            ->whereNotNull('calificacion')
            ->select(DB::raw("
                CASE
                    WHEN calificacion < 4  THEN 'Insuficiente (0–3)'
                    WHEN calificacion < 7  THEN 'Regular (4–6)'
                    WHEN calificacion < 9  THEN 'Bueno (7–8)'
                    ELSE 'Sobresaliente (9–10)'
                END AS rango,
                COUNT(*) AS cantidad
            "))
            ->groupBy('rango')
            ->orderBy('rango')
            ->get();

        // ── Estado de períodos del ciclo activo ───────────────────────────────
        $cicloActivo = \App\Models\CicloLectivo::where('estado', 'activo')->first();
        $estadoPeriodos = $cicloActivo
            ? collect(CicloLectivo::PERIODOS)->map(fn($label, $key) => [
                'key'     => $key,
                'label'   => $label,
                'cerrado' => in_array($key, $cicloActivo->periodos_cerrados ?? []),
            ])->values()
            : [];

        return Inertia::render('Dashboard/Educativo', [
            'kpis' => [
                'total_alumnos'      => $totalAlumnos,
                'alumnos_inscritos'  => $alumnosInscritos,
                'alumnos_en_alerta'  => $alumnosEnAlerta,
                'sin_asistencia_hoy' => $sinAsistenciaHoy,
            ],
            'promedios_por_seccion'   => $promediosPorSeccion,
            'aprobados_por_periodo'   => $aprobadosPorPeriodo,  // renombrado
            'distribucion_notas'      => $distribucion,
            'estado_periodos'         => $estadoPeriodos,
            'ciclo_activo'            => $cicloActivo,
            'umbral'                  => $umbral,
            'periodos'                => CicloLectivo::PERIODOS,
        ]);
    }
}
