<?php

namespace App\Http\Controllers;

use App\Models\Auditoria;
use App\Models\Horario;
use App\Models\Materia;
use App\Models\Personal;
use App\Models\Seccion;
use Illuminate\Http\Request;
use Inertia\Inertia;

/**
 * HorarioController
 * -----------------
 * Agenda de clases: qué materia se dicta en qué sección, con qué docente,
 * qué día y en qué horario. Valida que no haya superposición ni para la
 * sección ni para el docente (ver Horario::conflictos()).
 */
class HorarioController extends Controller
{
    /** Selector: lista de secciones para elegir cuál horario ver */
    public function index()
    {
        $this->authorize('viewAny', Horario::class);

        $secciones = Seccion::with('cicloLectivo')
            ->withCount('inscripciones')
            ->orderBy('grado')
            ->orderBy('division')
            ->get();

        return Inertia::render('Horarios/Index', [
            'secciones' => $secciones,
        ]);
    }

    /** Grilla semanal de horario de una sección puntual */
    public function porSeccion(Seccion $seccion)
    {
        $this->authorize('viewAny', Horario::class);

        $clases = Horario::with(['materia', 'docente'])
            ->where('seccion_id', $seccion->id)
            ->orderBy('hora_inicio')
            ->get();

        return Inertia::render('Horarios/PorSeccion', [
            'seccion' => $seccion->load('cicloLectivo'),
            'clases'  => $clases,
            'dias'    => Horario::DIAS,
        ]);
    }

    /** Atajo: el propio docente ve su horario sin necesitar saber su ID de personal */
    public function miHorario()
    {
        $personal = auth()->user()->personal;

        if (!$personal) {
            abort(404, 'Tu usuario no tiene un legajo de personal asociado.');
        }

        return $this->porDocente($personal);
    }

    /** Horario semanal de un docente, cruzando todas las secciones donde dicta clase */
    public function porDocente(Personal $docente)
    {
        $this->authorize('viewAny', Horario::class);

        $clases = Horario::with(['materia', 'seccion'])
            ->where('docente_id', $docente->id)
            ->orderBy('hora_inicio')
            ->get();

        return Inertia::render('Horarios/PorDocente', [
            'docente' => $docente,
            'clases'  => $clases,
            'dias'    => Horario::DIAS,
        ]);
    }

    /** Formulario para agregar una clase al horario de una sección */
    public function create(Request $request)
    {
        $this->authorize('create', Horario::class);

        $seccion = Seccion::findOrFail($request->query('seccion_id'));

        return Inertia::render('Horarios/Create', [
            'seccion'  => $seccion,
            'materias' => Materia::orderBy('nombre')->get(['id', 'nombre']),
            'docentes' => Personal::where('tipo', 'docente')
                ->where('situacion_revista', 'activo')
                ->orderBy('apellido')
                ->get(['id', 'nombre', 'apellido']),
            'dias'     => Horario::DIAS,
        ]);
    }

    public function store(Request $request)
    {
        $this->authorize('create', Horario::class);

        $validated = $request->validate([
            'seccion_id'  => 'required|exists:secciones,id',
            'materia_id'  => 'required|exists:materias,id',
            'docente_id'  => 'required|exists:personal,id',
            'dia_semana'  => ['required', 'string', 'in:' . implode(',', array_keys(Horario::DIAS))],
            'hora_inicio' => 'required|date_format:H:i',
            'hora_fin'    => 'required|date_format:H:i|after:hora_inicio',
            'aula'        => 'nullable|string|max:50',
        ]);

        $conflictos = Horario::conflictos(
            (int) $validated['seccion_id'],
            (int) $validated['docente_id'],
            $validated['dia_semana'],
            $validated['hora_inicio'],
            $validated['hora_fin'],
        );

        if (!empty($conflictos)) {
            return back()->withErrors(['hora_inicio' => implode(' ', $conflictos)])->withInput();
        }

        $horario = Horario::create($validated);

        Auditoria::registrar('horarios', 'crear', $horario->id, null, $horario->toArray());

        return redirect()->route('horarios.por-seccion', $validated['seccion_id'])
            ->with('success', 'Clase agregada al horario.');
    }

    /** Formulario para editar una clase existente */
    public function edit(Horario $horario)
    {
        $this->authorize('update', $horario);

        return Inertia::render('Horarios/Edit', [
            'horario'  => $horario,
            'materias' => Materia::orderBy('nombre')->get(['id', 'nombre']),
            'docentes' => Personal::where('tipo', 'docente')
                ->where('situacion_revista', 'activo')
                ->orderBy('apellido')
                ->get(['id', 'nombre', 'apellido']),
            'dias'     => Horario::DIAS,
        ]);
    }

    public function update(Request $request, Horario $horario)
    {
        $this->authorize('update', $horario);

        $validated = $request->validate([
            'materia_id'  => 'required|exists:materias,id',
            'docente_id'  => 'required|exists:personal,id',
            'dia_semana'  => ['required', 'string', 'in:' . implode(',', array_keys(Horario::DIAS))],
            'hora_inicio' => 'required|date_format:H:i',
            'hora_fin'    => 'required|date_format:H:i|after:hora_inicio',
            'aula'        => 'nullable|string|max:50',
        ]);

        $conflictos = Horario::conflictos(
            $horario->seccion_id,
            (int) $validated['docente_id'],
            $validated['dia_semana'],
            $validated['hora_inicio'],
            $validated['hora_fin'],
            $horario->id,
        );

        if (!empty($conflictos)) {
            return back()->withErrors(['hora_inicio' => implode(' ', $conflictos)])->withInput();
        }

        $anterior = $horario->toArray();
        $horario->update($validated);

        Auditoria::registrar('horarios', 'editar', $horario->id, $anterior, $horario->fresh()->toArray());

        return redirect()->route('horarios.por-seccion', $horario->seccion_id)
            ->with('success', 'Horario actualizado.');
    }

    public function destroy(Horario $horario)
    {
        $this->authorize('delete', $horario);

        $seccionId = $horario->seccion_id;

        Auditoria::registrar('horarios', 'eliminar', $horario->id, $horario->toArray(), null);
        $horario->delete();

        return redirect()->route('horarios.por-seccion', $seccionId)
            ->with('success', 'Clase eliminada del horario.');
    }
}
