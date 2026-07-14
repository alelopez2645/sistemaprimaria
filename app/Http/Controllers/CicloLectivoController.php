<?php

namespace App\Http\Controllers;

use App\Models\CicloLectivo;
use App\Models\Auditoria;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;

/**
 * CicloLectivoController
 * ----------------------
 * Gestión completa del ciclo lectivo: alta, cierre y control de períodos.
 * Incluye el bloqueo/desbloqueo de períodos que impide editar calificaciones
 * una vez cerrado el bimestre (requerimiento DGE).
 */
class CicloLectivoController extends Controller
{
    /** Lista todos los ciclos lectivos */
    public function index()
    {
        $this->authorize('viewAny', CicloLectivo::class);

        $ciclos = CicloLectivo::with('periodos')->orderByDesc('anio')->get();

        return Inertia::render('CicloLectivo/Index', [
            'ciclos' => $ciclos,
        ]);
    }

    /** Formulario de alta */
    public function create()
    {
        $this->authorize('create', CicloLectivo::class);

        return Inertia::render('CicloLectivo/Create');
    }

    /** Guardar nuevo ciclo */
    public function store(Request $request)
    {
        $this->authorize('create', CicloLectivo::class);

        $validated = $request->validate([
            'anio'         => 'required|integer|min:2020|max:2099|unique:ciclos_lectivos,anio',
            'fecha_inicio' => 'required|date',
            'fecha_fin'    => 'required|date|after:fecha_inicio',
            'observaciones'=> 'nullable|string|max:500',
        ]);

        // Solo puede haber un ciclo activo a la vez
        $hayActivo = CicloLectivo::where('estado', 'activo')->exists();

        $ciclo = CicloLectivo::create([
            ...$validated,
            'estado'            => $hayActivo ? 'preparacion' : 'activo',
            'periodos_cerrados' => [],
        ]);

        // Crear automáticamente los 7 períodos normativos DGE para este ciclo.
        $orden = 0;
        foreach (CicloLectivo::PERIODOS_EDITABLES as $clave => $etiqueta) {
            $ciclo->periodos()->create([
                'clave'         => $clave,
                'etiqueta'      => $etiqueta,
                'orden'         => $orden++,
                'personalizado' => false,
                'cerrado'       => false,
            ]);
        }

        Auditoria::registrar('ciclos_lectivos', 'crear', $ciclo->id, null, $ciclo->toArray());

        return redirect()->route('ciclos-lectivos.index')
            ->with('success', "Ciclo lectivo {$ciclo->anio} creado.");
    }

    /** Formulario de edición */
    public function edit(CicloLectivo $ciclosLectivo)
    {
        $this->authorize('update', $ciclosLectivo);

        return Inertia::render('CicloLectivo/Edit', [
            'ciclo'         => $ciclosLectivo,
            'periodos'      => $ciclosLectivo->periodos()->get(),
            'hayOtroActivo' => CicloLectivo::where('estado', 'activo')->where('id', '!=', $ciclosLectivo->id)->exists(),
        ]);
    }

    /** Guardar cambios generales del ciclo (fechas, observaciones) */
    public function update(Request $request, CicloLectivo $ciclosLectivo)
    {
        $this->authorize('update', $ciclosLectivo);

        $validated = $request->validate([
            'fecha_inicio'  => 'required|date',
            'fecha_fin'     => 'required|date|after:fecha_inicio',
            'observaciones' => 'nullable|string|max:500',
        ]);

        $anterior = $ciclosLectivo->toArray();
        $ciclosLectivo->update($validated);

        Auditoria::registrar('ciclos_lectivos', 'editar', $ciclosLectivo->id, $anterior, $ciclosLectivo->fresh()->toArray());

        return back()->with('success', "Ciclo lectivo {$ciclosLectivo->anio} actualizado.");
    }

    /**
     * Activar un ciclo que está "en preparación".
     * Solo puede haber un ciclo activo a la vez: si ya hay uno, hay que
     * cerrarlo primero.
     */
    public function activar(CicloLectivo $ciclosLectivo)
    {
        $this->authorize('update', $ciclosLectivo);

        if ($ciclosLectivo->estado !== 'preparacion') {
            return back()->withErrors(['estado' => 'Solo se puede activar un ciclo que está en preparación.']);
        }

        if (CicloLectivo::where('estado', 'activo')->exists()) {
            return back()->withErrors(['estado' => 'Ya hay un ciclo activo. Cerralo antes de activar este.']);
        }

        $anterior = $ciclosLectivo->toArray();
        $ciclosLectivo->update(['estado' => 'activo']);

        Auditoria::registrar('ciclos_lectivos', 'activar', $ciclosLectivo->id, $anterior, $ciclosLectivo->fresh()->toArray());

        return back()->with('success', "Ciclo lectivo {$ciclosLectivo->anio} activado.");
    }

    /**
     * Agregar una etapa de evaluación personalizada al ciclo (además de
     * los 7 períodos normativos DGE). No participa del cálculo automático
     * de Calificación Definitiva.
     */
    public function agregarPeriodo(Request $request, CicloLectivo $ciclosLectivo)
    {
        $this->authorize('update', $ciclosLectivo);

        $validated = $request->validate([
            'etiqueta'     => 'required|string|max:100',
            'fecha_inicio' => 'nullable|date',
            'fecha_fin'    => 'nullable|date|after_or_equal:fecha_inicio',
        ]);

        $clave = 'custom_' . \Illuminate\Support\Str::slug($validated['etiqueta'], '_') . '_' . uniqid();
        $orden = ($ciclosLectivo->periodos()->max('orden') ?? 0) + 1;

        $periodo = $ciclosLectivo->periodos()->create([
            'clave'         => $clave,
            'etiqueta'      => $validated['etiqueta'],
            'fecha_inicio'  => $validated['fecha_inicio'] ?? null,
            'fecha_fin'     => $validated['fecha_fin'] ?? null,
            'orden'         => $orden,
            'personalizado' => true,
            'cerrado'       => false,
        ]);

        Auditoria::registrar('ciclos_lectivos', 'agregar_periodo', $ciclosLectivo->id, null, $periodo->toArray());

        return back()->with('success', "Etapa de evaluación \"{$periodo->etiqueta}\" agregada.");
    }

    /** Editar etiqueta / fechas de un período (normativo o personalizado) */
    public function actualizarPeriodo(Request $request, CicloLectivo $ciclosLectivo, \App\Models\CicloPeriodo $periodo)
    {
        $this->authorize('update', $ciclosLectivo);

        if ($periodo->ciclo_lectivo_id !== $ciclosLectivo->id) {
            abort(404);
        }

        $validated = $request->validate([
            'etiqueta'     => $periodo->personalizado ? 'required|string|max:100' : 'nullable|string',
            'fecha_inicio' => 'nullable|date',
            'fecha_fin'    => 'nullable|date|after_or_equal:fecha_inicio',
        ]);

        $anterior = $periodo->toArray();

        $periodo->update([
            'etiqueta'     => $periodo->personalizado ? $validated['etiqueta'] : $periodo->etiqueta,
            'fecha_inicio' => $validated['fecha_inicio'] ?? null,
            'fecha_fin'    => $validated['fecha_fin'] ?? null,
        ]);

        Auditoria::registrar('ciclos_lectivos', 'actualizar_periodo', $ciclosLectivo->id, $anterior, $periodo->fresh()->toArray());

        return back()->with('success', "Período \"{$periodo->etiqueta}\" actualizado.");
    }

    /** Eliminar un período personalizado (los 7 normativos no se pueden borrar) */
    public function eliminarPeriodo(CicloLectivo $ciclosLectivo, \App\Models\CicloPeriodo $periodo)
    {
        $this->authorize('update', $ciclosLectivo);

        if ($periodo->ciclo_lectivo_id !== $ciclosLectivo->id) {
            abort(404);
        }

        if (! $periodo->personalizado) {
            return back()->withErrors(['periodo' => 'Los períodos normativos DGE no pueden eliminarse.']);
        }

        $tieneCalificaciones = \App\Models\Calificacion::where('periodo', $periodo->clave)
            ->whereHas('seccion', fn($q) => $q->where('ciclo_lectivo_id', $ciclosLectivo->id))
            ->exists();

        if ($tieneCalificaciones) {
            return back()->withErrors(['periodo' => 'No se puede eliminar: ya hay calificaciones cargadas en este período.']);
        }

        $anterior = $periodo->toArray();
        $etiqueta = $periodo->etiqueta;
        $periodo->delete();

        Auditoria::registrar('ciclos_lectivos', 'eliminar_periodo', $ciclosLectivo->id, $anterior, null);

        return back()->with('success', "Etapa de evaluación \"{$etiqueta}\" eliminada.");
    }

    /** Detalle del ciclo con estado de períodos */
    public function show(CicloLectivo $ciclosLectivo)
    {
        $this->authorize('view', $ciclosLectivo);

        $ciclo = $ciclosLectivo->load('secciones');

        return Inertia::render('CicloLectivo/Show', [
            'ciclo'    => $ciclo,
            'periodos' => $this->estadoPeriodos($ciclo),
        ]);
    }

    /**
     * Cerrar el ciclo activo.
     * Cierra todos los períodos abiertos automáticamente.
     */
    public function cerrar(CicloLectivo $ciclosLectivo)
    {
        $this->authorize('update', $ciclosLectivo);

        if ($ciclosLectivo->estado !== 'activo') {
            return back()->withErrors(['estado' => 'Solo se puede cerrar un ciclo activo.']);
        }

        $anterior = $ciclosLectivo->toArray();
        $todosLosPeriodos = array_keys(CicloLectivo::PERIODOS);

        $ciclosLectivo->update([
            'estado'            => 'cerrado',
            'periodos_cerrados' => $todosLosPeriodos,
        ]);

        // Cerrar también cualquier período personalizado que hubiera quedado abierto.
        $ciclosLectivo->periodos()->update(['cerrado' => true]);

        Auditoria::registrar('ciclos_lectivos', 'cerrar', $ciclosLectivo->id, $anterior, $ciclosLectivo->fresh()->toArray());

        return redirect()->route('ciclos-lectivos.index')
            ->with('success', "Ciclo lectivo {$ciclosLectivo->anio} cerrado. Todos los períodos quedan bloqueados.");
    }

    /**
     * Cerrar un período específico (ej: "bim1").
     * Una vez cerrado, las calificaciones de ese período no pueden editarse
     * a menos que el Director lo reabra explícitamente.
     */
    public function cerrarPeriodo(Request $request, CicloLectivo $ciclosLectivo)
    {
        $this->authorize('update', $ciclosLectivo);

        $request->validate([
            'periodo' => ['required', 'string', 'in:' . implode(',', $ciclosLectivo->clavesPeriodosEditables())],
        ]);

        $periodo = $request->periodo;
        $fila    = $ciclosLectivo->periodos()->where('clave', $periodo)->first();

        if ($fila?->cerrado) {
            return back()->withErrors(['periodo' => "El período '{$fila->etiqueta}' ya está cerrado."]);
        }

        $anterior = $ciclosLectivo->toArray();
        $fila?->update(['cerrado' => true]);

        // Mantener sincronizado el array legado para los 7 períodos normativos
        // (lo siguen leyendo BoletinController/DashboardEducativoController).
        if (array_key_exists($periodo, CicloLectivo::PERIODOS_EDITABLES)) {
            $cerrados = $ciclosLectivo->periodos_cerrados ?? [];
            if (! in_array($periodo, $cerrados)) {
                $cerrados[] = $periodo;
                $ciclosLectivo->update(['periodos_cerrados' => $cerrados]);
            }
        }

        $label = $fila->etiqueta ?? CicloLectivo::labelPeriodo($periodo);

        Auditoria::registrar('ciclos_lectivos', 'cerrar_periodo', $ciclosLectivo->id, $anterior, [
            'periodo' => $periodo,
        ]);

        return back()->with('success', "Período {$label} cerrado. Las calificaciones quedan bloqueadas.");
    }

    /**
     * Reabrir un período cerrado.
     * Solo disponible para el Director.
     */
    public function reabrirPeriodo(Request $request, CicloLectivo $ciclosLectivo)
    {
        $this->authorize('update', $ciclosLectivo);

        $request->validate([
            'periodo' => ['required', 'string', 'in:' . implode(',', $ciclosLectivo->clavesPeriodosEditables())],
            'motivo'  => 'required|string|max:500',
        ]);

        $periodo = $request->periodo;
        $fila    = $ciclosLectivo->periodos()->where('clave', $periodo)->first();

        if (! $fila?->cerrado) {
            return back()->withErrors(['periodo' => "El período '{$periodo}' no está cerrado."]);
        }

        $anterior = $ciclosLectivo->toArray();
        $fila->update(['cerrado' => false]);

        if (array_key_exists($periodo, CicloLectivo::PERIODOS_EDITABLES)) {
            $cerrados = array_values(array_filter($ciclosLectivo->periodos_cerrados ?? [], fn($p) => $p !== $periodo));
            $ciclosLectivo->update(['periodos_cerrados' => $cerrados]);
        }

        Auditoria::registrar('ciclos_lectivos', 'reabrir_periodo', $ciclosLectivo->id, $anterior, [
            'periodo' => $periodo,
            'motivo'  => $request->motivo,
        ]);

        return back()->with('success', "Período {$fila->etiqueta} reabierto. Motivo registrado en auditoría.");
    }

    // ── Privados ─────────────────────────────────────────────────────────────

    /** Construye el estado visual de cada período */
    private function estadoPeriodos(CicloLectivo $ciclo): array
    {
        $cerrados = $ciclo->periodos_cerrados ?? [];

        return collect(CicloLectivo::PERIODOS)->map(function ($label, $key) use ($cerrados) {
            return [
                'key'     => $key,
                'label'   => $label,
                'cerrado' => in_array($key, $cerrados),
            ];
        })->values()->toArray();
    }
}
