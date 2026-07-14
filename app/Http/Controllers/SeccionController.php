<?php

namespace App\Http\Controllers;

use App\Models\Auditoria;
use App\Models\CicloLectivo;
use App\Models\Inscripcion;
use App\Models\Personal;
use App\Models\Seccion;
use Illuminate\Http\Request;
use Inertia\Inertia;

class SeccionController extends Controller
{
    public function index()
    {
        $this->authorize('viewAny', Seccion::class);

        $secciones = Seccion::with(['cicloLectivo', 'docenteTitular'])
            ->withCount(['inscripciones' => fn ($q) => $q->where('estado', 'activa')])
            ->orderBy('grado')
            ->orderBy('division')
            ->paginate(20);

        return Inertia::render('Secciones/Index', [
            'secciones' => $secciones,
        ]);
    }

    public function create()
    {
        $this->authorize('create', Seccion::class);

        return Inertia::render('Secciones/Create', [
            'ciclos'   => CicloLectivo::where('estado', '!=', 'cerrado')->orderByDesc('anio')->get(),
            'docentes' => Personal::where('tipo', 'docente')->where('situacion_revista', 'activo')->orderBy('apellido')->get(['id', 'nombre', 'apellido']),
        ]);
    }

    public function store(Request $request)
    {
        $this->authorize('create', Seccion::class);

        $validated = $request->validate([
            'ciclo_lectivo_id'   => 'required|exists:ciclos_lectivos,id',
            'grado'              => 'required|integer|between:1,7',
            'division'           => 'required|string|max:1',
            // Acepta tanto 'mañana' (con ñ, valor real en BD) como 'manana' (sin ñ, desde frontend)
            'turno'              => ['required', 'string', function ($attribute, $value, $fail) {
                $validos = ['mañana', 'manana', 'tarde', 'vespertino'];
                if (! in_array($value, $validos)) {
                    $fail('El turno seleccionado no es válido.');
                }
            }],
            'docente_titular_id' => 'nullable|exists:personal,id',
            'capacidad'          => 'nullable|integer|min:1|max:50',
        ]);

        // Normalizar: la BD solo acepta 'mañana' o 'tarde' (valores del enum de la migración)
        if ($validated['turno'] === 'manana') {
            $validated['turno'] = 'mañana';
        }

        // Verificar duplicado
        $existe = Seccion::where('ciclo_lectivo_id', $validated['ciclo_lectivo_id'])
            ->where('grado',    $validated['grado'])
            ->where('division', $validated['division'])
            ->where('turno',    $validated['turno'])
            ->exists();

        if ($existe) {
            return back()->withErrors([
                'division' => 'Ya existe una sección con ese grado, división y turno en este ciclo lectivo.',
            ]);
        }

        $seccion = Seccion::create($validated);

        Auditoria::registrar('secciones', 'crear', $seccion->id, null, $seccion->toArray());

        return redirect('/secciones')
            ->with('success', "Sección {$seccion->grado}° {$seccion->division} creada.");
    }

    public function show(Seccion $seccion)
    {
        $this->authorize('view', $seccion);

        return Inertia::render('Secciones/Show', [
            'seccion' => $seccion->load(['cicloLectivo', 'docenteTitular', 'inscripciones.alumno']),
        ]);
    }

    public function edit(Seccion $seccion)
    {
        $this->authorize('update', $seccion);

        return Inertia::render('Secciones/Edit', [
            'seccion'  => $seccion->load('cicloLectivo'),
            'ciclos'   => CicloLectivo::where('estado', '!=', 'cerrado')->orderByDesc('anio')->get(),
            'docentes' => Personal::where('tipo', 'docente')->where('situacion_revista', 'activo')->orderBy('apellido')->get(['id', 'nombre', 'apellido']),
        ]);
    }

    public function update(Request $request, Seccion $seccion)
    {
        $this->authorize('update', $seccion);

        $validated = $request->validate([
            'docente_titular_id' => 'nullable|exists:personal,id',
            'capacidad'          => 'nullable|integer|min:1|max:50',
        ]);

        $anterior = $seccion->toArray();
        $seccion->update($validated);
        Auditoria::registrar('secciones', 'editar', $seccion->id, $anterior, $seccion->fresh()->toArray());

        return redirect('/secciones')->with('success', 'Sección actualizada.');
    }

    public function destroy(Seccion $seccion)
    {
        $this->authorize('delete', $seccion);

        if (Inscripcion::where('seccion_id', $seccion->id)->where('estado', 'activa')->exists()) {
            // CORRECCIÓN: antes usaba withErrors(), pero Index.jsx no tiene
            // formulario para mostrar ese error — el bloqueo pasaba en silencio.
            // Layout.jsx sí muestra flash('error') como banner global.
            return back()->with('error', 'No se puede eliminar la sección porque tiene alumnos inscriptos activos.');
        }

        Auditoria::registrar('secciones', 'eliminar', $seccion->id, $seccion->toArray(), null);
        $seccion->delete();

        return redirect('/secciones')->with('success', 'Sección eliminada.');
    }
}
