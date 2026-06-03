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
        $ciclos = CicloLectivo::orderByDesc('anio')->get();

        return Inertia::render('CicloLectivo/Index', [
            'ciclos' => $ciclos,
        ]);
    }

    /** Formulario de alta */
    public function create()
    {
        return Inertia::render('CicloLectivo/Create');
    }

    /** Guardar nuevo ciclo */
    public function store(Request $request)
    {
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

        Auditoria::registrar('ciclos_lectivos', 'crear', $ciclo->id, null, $ciclo->toArray());

        return redirect()->route('ciclos-lectivos.index')
            ->with('success', "Ciclo lectivo {$ciclo->anio} creado.");
    }

    /** Detalle del ciclo con estado de períodos */
    public function show(CicloLectivo $ciclosLectivo)
    {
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
            'periodo' => ['required', 'string', 'in:' . implode(',', array_keys(CicloLectivo::PERIODOS))],
        ]);

        $periodo   = $request->periodo;
        $cerrados  = $ciclosLectivo->periodos_cerrados ?? [];

        if (in_array($periodo, $cerrados)) {
            return back()->withErrors(['periodo' => "El período '{$periodo}' ya está cerrado."]);
        }

        $cerrados[] = $periodo;
        $anterior   = $ciclosLectivo->toArray();

        $ciclosLectivo->update(['periodos_cerrados' => $cerrados]);

        Auditoria::registrar('ciclos_lectivos', 'cerrar_periodo', $ciclosLectivo->id, $anterior, [
            'periodo' => $periodo,
            'cerrados_ahora' => $cerrados,
        ]);

        return back()->with('success', "Período " . CicloLectivo::PERIODOS[$periodo] . " cerrado. Las calificaciones quedan bloqueadas.");
    }

    /**
     * Reabrir un período cerrado.
     * Solo disponible para el Director.
     */
    public function reabrirPeriodo(Request $request, CicloLectivo $ciclosLectivo)
    {
        $this->authorize('update', $ciclosLectivo);

        $request->validate([
            'periodo' => ['required', 'string', 'in:' . implode(',', array_keys(CicloLectivo::PERIODOS))],
            'motivo'  => 'required|string|max:500',
        ]);

        $periodo  = $request->periodo;
        $cerrados = $ciclosLectivo->periodos_cerrados ?? [];

        if (!in_array($periodo, $cerrados)) {
            return back()->withErrors(['periodo' => "El período '{$periodo}' no está cerrado."]);
        }

        $cerrados = array_values(array_filter($cerrados, fn($p) => $p !== $periodo));
        $anterior = $ciclosLectivo->toArray();

        $ciclosLectivo->update(['periodos_cerrados' => $cerrados]);

        Auditoria::registrar('ciclos_lectivos', 'reabrir_periodo', $ciclosLectivo->id, $anterior, [
            'periodo' => $periodo,
            'motivo'  => $request->motivo,
            'cerrados_ahora' => $cerrados,
        ]);

        return back()->with('success', "Período " . CicloLectivo::PERIODOS[$periodo] . " reabierto. Motivo registrado en auditoría.");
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
