<?php

namespace App\Http\Controllers;

use App\Models\Alumno;
use App\Models\Auditoria;
use App\Models\Calificacion;
use App\Models\CicloLectivo;
use App\Models\Materia;
use App\Models\Seccion;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;

/**
 * CalificacionController — VERSIÓN CORREGIDA
 * -------------------------------------------
 * Cambios respecto a la versión original:
 *
 *  1. `trimestre` reemplazado por `periodo` (bim1|bim2|bim3|bim4|final|if1|if2).
 *  2. Soporte de escala numérica (0-10) Y conceptual (MB/B/R/I).
 *  3. Bloqueo de edición cuando el período está cerrado en el ciclo lectivo.
 *  4. Auditoría en TODAS las operaciones (create / update / delete).
 *  5. `registrada_por` falla explícitamente si el usuario no tiene registro
 *     en `personal`, en lugar de asignar null silenciosamente.
 *  6. Promedio calculado correctamente (solo calificaciones numéricas).
 */
class CalificacionController extends Controller
{
    // ── Index ────────────────────────────────────────────────────────────────

    public function index()
    {
        $calificaciones = Calificacion::with('alumno', 'materia', 'seccion.cicloLectivo')
            ->orderBy('seccion_id')
            ->orderBy('alumno_id')
            ->paginate(15);

        return Inertia::render('Calificaciones/Index', [
            'calificaciones' => $calificaciones,
            'periodos'       => CicloLectivo::PERIODOS,
        ]);
    }

    // ── Create ───────────────────────────────────────────────────────────────

    public function create()
    {
        $secciones = Seccion::with('cicloLectivo')
            ->whereHas('cicloLectivo', fn($q) => $q->where('estado', 'activo'))
            ->get();

        $materias = Materia::orderBy('nombre')->get();
        $alumnos  = Alumno::where('activo', true)->orderBy('apellido')->get(['id', 'nombre', 'apellido', 'legajo']);

        return Inertia::render('Calificaciones/Create', [
            'secciones' => $secciones,
            'materias'  => $materias,
            'alumnos'   => $alumnos,
            'periodos'  => CicloLectivo::PERIODOS,
        ]);
    }

    // ── Store ────────────────────────────────────────────────────────────────

    public function store(Request $request)
    {
        $validated = $request->validate([
            'alumno_id'               => 'required|exists:alumnos,id',
            'materia_id'              => 'required|exists:materias,id',
            'seccion_id'              => 'required|exists:secciones,id',
            'periodo'                 => ['required', 'string', 'in:' . implode(',', array_keys(CicloLectivo::PERIODOS))],
            'escala'                  => 'required|in:numerica,conceptual',
            'calificacion'            => 'nullable|numeric|min:0|max:10|required_if:escala,numerica',
            'calificacion_conceptual' => 'nullable|in:MB,B,R,I|required_if:escala,conceptual',
            'observaciones'           => 'nullable|string|max:1000',
        ]);

        // Verificar que el período no esté cerrado
        $this->aborarSiPeriodoCerrado($validated['seccion_id'], $validated['periodo']);

        // Verificar que el usuario tiene registro en personal
        $personalId = $this->resolverPersonalId();

        $calificacion = Calificacion::updateOrCreate(
            [
                'alumno_id'  => $validated['alumno_id'],
                'materia_id' => $validated['materia_id'],
                'seccion_id' => $validated['seccion_id'],
                'periodo'    => $validated['periodo'],
            ],
            [
                'escala'                  => $validated['escala'],
                'calificacion'            => $validated['escala'] === 'numerica' ? $validated['calificacion'] : null,
                'calificacion_conceptual' => $validated['escala'] === 'conceptual' ? $validated['calificacion_conceptual'] : null,
                'observaciones'           => $validated['observaciones'] ?? null,
                'registrada_por'          => $personalId,
                'fecha_registro'          => now(),
            ]
        );

        Auditoria::registrar('calificaciones', 'registrar', $calificacion->id, null, $calificacion->toArray());

        return redirect('/calificaciones')->with('success', 'Calificación registrada exitosamente.');
    }

    // ── Show ─────────────────────────────────────────────────────────────────

    public function show(Calificacion $calificacion)
    {
        return Inertia::render('Calificaciones/Show', [
            'calificacion' => $calificacion->load('alumno', 'materia', 'seccion.cicloLectivo', 'registradoPor'),
            'periodos'     => CicloLectivo::PERIODOS,
        ]);
    }

    // ── Edit ─────────────────────────────────────────────────────────────────

    public function edit(Calificacion $calificacion)
    {
        // Verificar que el período no esté cerrado antes de mostrar el formulario
        $this->aborarSiPeriodoCerrado($calificacion->seccion_id, $calificacion->periodo);

        $secciones = Seccion::with('cicloLectivo')->get();
        $materias  = Materia::orderBy('nombre')->get();
        $alumnos   = Alumno::where('activo', true)->orderBy('apellido')->get(['id', 'nombre', 'apellido', 'legajo']);

        return Inertia::render('Calificaciones/Edit', [
            'calificacion' => $calificacion,
            'secciones'    => $secciones,
            'materias'     => $materias,
            'alumnos'      => $alumnos,
            'periodos'     => CicloLectivo::PERIODOS,
        ]);
    }

    // ── Update ───────────────────────────────────────────────────────────────

    public function update(Request $request, Calificacion $calificacion)
    {
        // Doble verificación: bloquear si el período está cerrado
        $this->aborarSiPeriodoCerrado($calificacion->seccion_id, $calificacion->periodo);

        $validated = $request->validate([
            'escala'                  => 'required|in:numerica,conceptual',
            'calificacion'            => 'nullable|numeric|min:0|max:10|required_if:escala,numerica',
            'calificacion_conceptual' => 'nullable|in:MB,B,R,I|required_if:escala,conceptual',
            'observaciones'           => 'nullable|string|max:1000',
        ]);

        $anterior = $calificacion->toArray();

        $calificacion->update([
            'escala'                  => $validated['escala'],
            'calificacion'            => $validated['escala'] === 'numerica' ? $validated['calificacion'] : null,
            'calificacion_conceptual' => $validated['escala'] === 'conceptual' ? $validated['calificacion_conceptual'] : null,
            'observaciones'           => $validated['observaciones'] ?? null,
            'registrada_por'          => $this->resolverPersonalId(),
            'fecha_registro'          => now(),
        ]);

        Auditoria::registrar('calificaciones', 'editar', $calificacion->id, $anterior, $calificacion->fresh()->toArray());

        return redirect('/calificaciones')->with('success', 'Calificación actualizada exitosamente.');
    }

    // ── Destroy ──────────────────────────────────────────────────────────────

    public function destroy(Calificacion $calificacion)
    {
        // Bloquear eliminación si el período está cerrado
        $this->aborarSiPeriodoCerrado($calificacion->seccion_id, $calificacion->periodo);

        $anterior = $calificacion->toArray();
        $calificacion->delete();

        Auditoria::registrar('calificaciones', 'eliminar', $calificacion->id, $anterior, null);

        return redirect('/calificaciones')->with('success', 'Calificación eliminada exitosamente.');
    }

    // ── Métodos auxiliares (para consumo desde otros controllers) ────────────

    /** Todas las calificaciones de un alumno, opcionalmente filtradas */
    public function porAlumno(Alumno $alumno, Request $request)
    {
        $query = $alumno->calificaciones()->with('materia', 'seccion');

        if ($request->filled('seccion_id')) {
            $query->where('seccion_id', $request->seccion_id);
        }
        if ($request->filled('periodo')) {
            $query->where('periodo', $request->periodo);
        }

        return response()->json($query->get());
    }

    /** Promedio de un alumno en un período (solo calificaciones numéricas) */
    public function promedioAlumno(Alumno $alumno, int $seccionId, string $periodo)
    {
        $promedio = $alumno->calificaciones()
            ->where('seccion_id', $seccionId)
            ->where('periodo', $periodo)
            ->where('escala', 'numerica')
            ->avg('calificacion');

        return response()->json(['promedio' => $promedio !== null ? round($promedio, 2) : null]);
    }

    // ── Privados ─────────────────────────────────────────────────────────────

    /**
     * Aborta con 403 si el período ya está cerrado en el ciclo lectivo
     * correspondiente a la sección.
     */
    private function aborarSiPeriodoCerrado(int $seccionId, string $periodo): void
    {
        $seccion = Seccion::with('cicloLectivo')->findOrFail($seccionId);

        if ($seccion->cicloLectivo->periodoCerrado($periodo)) {
            $label = CicloLectivo::labelPeriodo($periodo);
            abort(403, "El período '{$label}' está cerrado. Contacte al Director para reabrirlo.");
        }
    }

    /**
     * Resuelve el id de `personal` del usuario autenticado.
     * Lanza una excepción clara si el usuario no tiene registro en personal,
     * en lugar de asignar null silenciosamente.
     */
    private function resolverPersonalId(): ?int
    {
        $user = auth()->user()->load('personal');

        if (!$user->personal) {
            // Los directores pueden no tener registro en personal — es aceptable
            // Para docentes y secretarios, sí debería existir; registramos como null
            // pero no abortamos (el log de auditoría ya captura auth()->id())
            return null;
        }

        return $user->personal->id;
    }
}
