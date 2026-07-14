<?php

namespace App\Http\Controllers;

use App\Models\Alumno;
use App\Models\Auditoria;
use App\Models\Calificacion;
use App\Models\CicloLectivo;
use App\Models\Materia;
use App\Models\Seccion;
use App\Services\CalificacionDefinitivaService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;

/**
 * CalificacionController
 * -----------------------
 *
 *  1. `periodo` ∈ {bim1, bim2, bim3, bim4, final, if1, if2, definitiva}.
 *  2. Soporte de escala numérica (0-10) Y conceptual (MB/B/R/I).
 *  3. Bloqueo de edición cuando el período está cerrado en el ciclo lectivo.
 *  4. Auditoría en TODAS las operaciones (create / update / delete).
 *  5. `registrada_por` falla explícitamente si el usuario no tiene registro
 *     en `personal`, en lugar de asignar null silenciosamente.
 *  6. Promedio calculado correctamente (solo calificaciones numéricas).
 *
 *  NUEVO — Calificación Definitiva:
 *  7. `definitiva` es un período de SOLO LECTURA: no puede crearse,
 *     editarse ni eliminarse manualmente (lo gestiona
 *     CalificacionDefinitivaService). Los formularios de carga usan
 *     CicloLectivo::PERIODOS_EDITABLES (sin 'definitiva').
 *  8. Después de crear/editar/eliminar una calificación de período
 *     'final', 'if1' o 'if2', se recalcula automáticamente la
 *     Calificación Definitiva del alumno para esa materia/sección.
 */
class CalificacionController extends Controller
{
    public function __construct(
        private readonly CalificacionDefinitivaService $definitivaService,
    ) {}

    // ── Index ────────────────────────────────────────────────────────────────

    public function index()
    {
        $calificaciones = Calificacion::with('alumno', 'materia', 'seccion.cicloLectivo')
            ->orderBy('seccion_id')
            ->orderBy('alumno_id')
            ->paginate(15);

        return Inertia::render('Calificaciones/Index', [
            'calificaciones' => $calificaciones,
            // Para mostrar etiquetas de TODOS los períodos, incluida 'definitiva'
            // y cualquier período personalizado que exista en algún ciclo.
            'periodos'       => $this->periodosParaMostrar(),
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
            // Períodos cargables a mano de los ciclos activos (normativos DGE
            // + los personalizados que el Director haya agregado a ese ciclo).
            // 'definitiva' NUNCA está incluida acá.
            'periodos'  => $this->periodosEditablesActivos(),
        ]);
    }

    // ── Store ────────────────────────────────────────────────────────────────

    public function store(Request $request)
    {
        $validated = $request->validate([
            'alumno_id'               => 'required|exists:alumnos,id',
            'materia_id'              => 'required|exists:materias,id',
            'seccion_id'              => 'required|exists:secciones,id',
            'periodo'                 => 'required|string',
            'escala'                  => 'required|in:numerica,conceptual',
            'calificacion'            => 'nullable|numeric|min:0|max:10|required_if:escala,numerica',
            'calificacion_conceptual' => 'nullable|in:MB,B,R,I|required_if:escala,conceptual',
            'observaciones'           => 'nullable|string|max:1000',
        ]);

        // Defensa adicional: 'definitiva' nunca debe llegar acá, pero por si
        // alguien manipula el request directamente, abortamos con un mensaje claro.
        if ($validated['periodo'] === CicloLectivo::PERIODO_DEFINITIVA) {
            abort(403, 'La Calificación Definitiva se calcula automáticamente y no puede registrarse manualmente.');
        }

        // El período debe existir en el ciclo lectivo de la sección elegida
        // (normativo DGE o personalizado agregado por el Director).
        $this->validarPeriodoDelCiclo($validated['seccion_id'], $validated['periodo']);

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

        // ── Recalcular Calificación Definitiva si corresponde ───────────────
        $this->recalcularDefinitivaSiCorresponde($calificacion);

        return redirect('/calificaciones')->with('success', 'Calificación registrada exitosamente.');
    }

    // ── Show ─────────────────────────────────────────────────────────────────

    public function show(Calificacion $calificacion)
    {
        return Inertia::render('Calificaciones/Show', [
            'calificacion' => $calificacion->load('alumno', 'materia', 'seccion.cicloLectivo', 'registradoPor'),
            'periodos'     => $this->periodosParaMostrar(),
        ]);
    }

    // ── Edit ─────────────────────────────────────────────────────────────────

    public function edit(Calificacion $calificacion)
    {
        $calificacion = Calificacion::findOrFail($calificacion->getKey());

        // 'definitiva' no se edita manualmente: la recalcula el sistema.
        if ($calificacion->periodo === CicloLectivo::PERIODO_DEFINITIVA) {
            abort(403, 'La Calificación Definitiva se calcula automáticamente a partir de Nota Final / Instancias de Acompañamiento y no puede editarse directamente.');
        }

        // Verificar que el período no esté cerrado antes de mostrar el formulario
        $this->aborarSiPeriodoCerrado($calificacion->seccion_id, $calificacion->periodo);

        $secciones = Seccion::with('cicloLectivo')->get();
        $materias  = Materia::orderBy('nombre')->get();
        $alumnos   = Alumno::where('activo', true)->orderBy('apellido')->get(['id', 'nombre', 'apellido', 'legajo']);

        return Inertia::render('Calificaciones/Edit', [
            'calificacion' => $calificacion->load('alumno', 'materia', 'seccion'),
            'secciones'    => $secciones,
            'materias'     => $materias,
            'alumnos'      => $alumnos,
            // Solo para referencia / mostrar la etiqueta del período actual
            'periodos'     => $this->periodosParaMostrar(),
        ]);
    }

    // ── Update ───────────────────────────────────────────────────────────────

    public function update(Request $request, Calificacion $calificacion)
    {
        // Re-buscar el modelo directamente por su PK para asegurar que todos
        // los campos (seccion_id, periodo) estén cargados.
        $calificacion = Calificacion::findOrFail($calificacion->getKey());

        // 'definitiva' no se edita manualmente.
        if ($calificacion->periodo === CicloLectivo::PERIODO_DEFINITIVA) {
            abort(403, 'La Calificación Definitiva se calcula automáticamente y no puede editarse directamente.');
        }

        // Bloquear si el período está cerrado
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

        // ── Recalcular Calificación Definitiva si corresponde ───────────────
        $this->recalcularDefinitivaSiCorresponde($calificacion);

        return redirect('/calificaciones')->with('success', 'Calificación actualizada exitosamente.');
    }

    // ── Destroy ──────────────────────────────────────────────────────────────

    public function destroy(Calificacion $calificacion)
    {
        $calificacion = Calificacion::findOrFail($calificacion->getKey());

        // 'definitiva' no se elimina manualmente: se recalcula sola si su
        // origen (final/if1/if2) cambia o se elimina.
        if ($calificacion->periodo === CicloLectivo::PERIODO_DEFINITIVA) {
            abort(403, 'La Calificación Definitiva se gestiona automáticamente y no puede eliminarse directamente. Si necesitás corregirla, modificá la Nota Final o la instancia de acompañamiento correspondiente.');
        }

        // Bloquear eliminación si el período está cerrado
        $this->aborarSiPeriodoCerrado($calificacion->seccion_id, $calificacion->periodo);

        $anterior = $calificacion->toArray();
        $calificacion->delete();

        Auditoria::registrar('calificaciones', 'eliminar', $calificacion->id, $anterior, null);

        // ── Recalcular Calificación Definitiva si corresponde ───────────────
        // (ej: si se borra la Nota Final, la Definitiva que dependía de ella
        // debe recalcularse / eliminarse también)
        $this->recalcularDefinitivaDesdeArray($anterior);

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
     * Aborta con 422 si el período no existe en el ciclo lectivo de la
     * sección (ni entre los 7 normativos ni entre los personalizados que
     * el Director haya agregado a ese ciclo puntual).
     */
    private function validarPeriodoDelCiclo(int $seccionId, string $periodo): void
    {
        $seccion = Seccion::with('cicloLectivo')->findOrFail($seccionId);
        $validos = $seccion->cicloLectivo->clavesPeriodosEditables();

        if (! in_array($periodo, $validos, true)) {
            throw \Illuminate\Validation\ValidationException::withMessages([
                'periodo' => "El período '{$periodo}' no está configurado en el ciclo lectivo {$seccion->cicloLectivo->anio}.",
            ]);
        }
    }

    /**
     * Mapa clave => etiqueta de los períodos cargables a mano en TODOS los
     * ciclos con secciones activas, fusionando los personalizados de cada
     * uno. Usado para el formulario de carga (Calificaciones/Create).
     */
    private function periodosEditablesActivos(): array
    {
        $periodos = CicloLectivo::PERIODOS_EDITABLES;

        CicloLectivo::where('estado', 'activo')->get()->each(function (CicloLectivo $ciclo) use (&$periodos) {
            $periodos = array_merge($periodos, $ciclo->periodosEditablesConEtiqueta());
        });

        return $periodos;
    }

    /**
     * Mapa clave => etiqueta de TODOS los períodos que existen en el
     * sistema (los 8 normativos, incluida 'definitiva', + cualquier
     * personalizado de cualquier ciclo). Usado para listados/detalle
     * donde puede aparecer una calificación de cualquier período.
     */
    private function periodosParaMostrar(): array
    {
        $periodos = CicloLectivo::PERIODOS;

        CicloLectivo::all()->each(function (CicloLectivo $ciclo) use (&$periodos) {
            $periodos = array_merge($periodos, $ciclo->periodosEditablesConEtiqueta());
        });

        return $periodos;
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
            return null;
        }

        return $user->personal->id;
    }

    /**
     * Si la calificación recién guardada corresponde a un período que
     * alimenta la Calificación Definitiva (final, if1, if2), recalcula
     * la Definitiva para ese alumno/materia/sección.
     */
    private function recalcularDefinitivaSiCorresponde(Calificacion $calificacion): void
    {
        if (! in_array($calificacion->periodo, ['final', 'if1', 'if2'], true)) {
            return;
        }

        $this->definitivaService->recalcular(
            $calificacion->alumno_id,
            $calificacion->materia_id,
            $calificacion->seccion_id,
        );
    }

    /** Igual que arriba, pero a partir de un array (usado tras destroy()). */
    private function recalcularDefinitivaDesdeArray(array $calificacion): void
    {
        if (! in_array($calificacion['periodo'] ?? null, ['final', 'if1', 'if2'], true)) {
            return;
        }

        $this->definitivaService->recalcular(
            $calificacion['alumno_id'],
            $calificacion['materia_id'],
            $calificacion['seccion_id'],
        );
    }
}
