<?php

namespace App\Http\Controllers;

use App\Models\Auditoria;
use App\Models\Materia;
use Illuminate\Http\Request;
use Inertia\Inertia;

class MateriaController extends Controller
{
    public function index()
    {
        $this->authorize('viewAny', Materia::class);

        return Inertia::render('Materias/Index', [
            'materias' => Materia::withCount('calificaciones')->orderBy('nombre')->paginate(20),
        ]);
    }

    public function create()
    {
        $this->authorize('create', Materia::class);

        return Inertia::render('Materias/Create');
    }

    public function store(Request $request)
    {
        $this->authorize('create', Materia::class);

        $validated = $request->validate([
            'nombre'          => 'required|string|max:100|unique:materias,nombre',
            'horas_semanales' => 'nullable|integer|min:1|max:40',
            'es_obligatoria'  => 'boolean',
            'descripcion'     => 'nullable|string|max:500',
        ], [
            'nombre.unique' => 'Ya existe una materia con ese nombre.',
        ]);

        $materia = Materia::create($validated);
        Auditoria::registrar('materias', 'crear', $materia->id, null, $materia->toArray());

        return redirect('/materias')->with('success', "Materia \"{$materia->nombre}\" creada.");
    }

    public function show(Materia $materia)
    {
        $this->authorize('view', $materia);

        return Inertia::render('Materias/Show', ['materia' => $materia]);
    }

    public function edit(Materia $materia)
    {
        $this->authorize('update', $materia);

        return Inertia::render('Materias/Edit', ['materia' => $materia]);
    }

    public function update(Request $request, Materia $materia)
    {
        $this->authorize('update', $materia);

        $validated = $request->validate([
            'nombre'          => 'required|string|max:100|unique:materias,nombre,' . $materia->id,
            'horas_semanales' => 'nullable|integer|min:1|max:40',
            'es_obligatoria'  => 'boolean',
            'descripcion'     => 'nullable|string|max:500',
        ]);

        $anterior = $materia->toArray();
        $materia->update($validated);
        Auditoria::registrar('materias', 'editar', $materia->id, $anterior, $materia->fresh()->toArray());

        return redirect('/materias')->with('success', 'Materia actualizada.');
    }

    public function destroy(Materia $materia)
    {
        // CORRECCIÓN: antes usaba el Gate 'realizar-backup' (pensado para Backup/Auditoría)
        // como permiso prestado, lo que además excluía a Secretario sin querer.
        $this->authorize('delete', $materia);

        // Verificar si tiene calificaciones usando la relación Eloquent
        if ($materia->calificaciones()->exists()) {
            // CORRECCIÓN: mismo caso que SeccionController — withErrors() no
            // se mostraba en ningún lado porque Index.jsx no tiene formulario.
            return back()->with('error', 'No se puede eliminar la materia porque tiene calificaciones registradas.');
        }

        Auditoria::registrar('materias', 'eliminar', $materia->id, $materia->toArray(), null);
        $materia->delete();

        return redirect('/materias')->with('success', 'Materia eliminada.');
    }
}

