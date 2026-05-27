<?php

namespace App\Http\Controllers;

use App\Models\Calificacion;
use App\Models\Alumno;
use App\Models\Materia;
use App\Models\Seccion;
use Illuminate\Http\Request;
use Inertia\Inertia;

class CalificacionController extends Controller
{
    public function index()
    {
        $calificaciones = Calificacion::with('alumno', 'materia', 'seccion')
            ->orderBy('seccion_id')
            ->orderBy('alumno_id')
            ->paginate(15);

        return Inertia::render('Calificaciones/Index', [
            'calificaciones' => $calificaciones,
        ]);
    }

    public function create()
    {
        $secciones = Seccion::with('cicloLectivo')->get();
        $materias = Materia::orderBy('nombre')->get();
        $alumnos = Alumno::where('activo', true)->orderBy('apellido')->get();

        return Inertia::render('Calificaciones/Create', [
            'secciones' => $secciones,
            'materias' => $materias,
            'alumnos' => $alumnos,
        ]);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'alumno_id' => 'required|exists:alumnos,id',
            'materia_id' => 'required|exists:materias,id',
            'seccion_id' => 'required|exists:secciones,id',
            'trimestre' => 'required|in:1,2,3',
            'calificacion' => 'required|numeric|min:0|max:10',
            'observaciones' => 'nullable|string',
        ]);

        $validated['registrada_por'] = auth()->user()->personal->id ?? null;
        $validated['fecha_registro'] = now();

        Calificacion::updateOrCreate(
            [
                'alumno_id' => $validated['alumno_id'],
                'materia_id' => $validated['materia_id'],
                'seccion_id' => $validated['seccion_id'],
                'trimestre' => $validated['trimestre'],
            ],
            $validated
        );

        return redirect('/calificaciones')->with('success', 'Calificación registrada exitosamente.');
    }

    public function show(Calificacion $calificacion)
    {
        return Inertia::render('Calificaciones/Show', [
            'calificacion' => $calificacion->load('alumno', 'materia', 'seccion', 'registradoPor'),
        ]);
    }

    public function edit(Calificacion $calificacion)
    {
        $secciones = Seccion::with('cicloLectivo')->get();
        $materias = Materia::orderBy('nombre')->get();
        $alumnos = Alumno::where('activo', true)->orderBy('apellido')->get();

        return Inertia::render('Calificaciones/Edit', [
            'calificacion' => $calificacion,
            'secciones' => $secciones,
            'materias' => $materias,
            'alumnos' => $alumnos,
        ]);
    }

    public function update(Request $request, Calificacion $calificacion)
    {
        $validated = $request->validate([
            'calificacion' => 'required|numeric|min:0|max:10',
            'observaciones' => 'nullable|string',
        ]);

        $calificacion->update($validated);

        return redirect('/calificaciones')->with('success', 'Calificación actualizada exitosamente.');
    }

    public function destroy(Calificacion $calificacion)
    {
        $calificacion->delete();
        return redirect('/calificaciones')->with('success', 'Calificación eliminada exitosamente.');
    }

    // Obtener calificaciones de un alumno por sección y trimestre
    public function porAlumno(Alumno $alumno, $seccionId = null, $trimestre = null)
    {
        $query = $alumno->calificaciones()
            ->with('materia', 'seccion');

        if ($seccionId) {
            $query->where('seccion_id', $seccionId);
        }

        if ($trimestre) {
            $query->where('trimestre', $trimestre);
        }

        return $query->get();
    }

    // Obtener promedio de un alumno por trimestre
    public function promedioAlumno(Alumno $alumno, $seccionId, $trimestre)
    {
        $promedio = $alumno->calificaciones()
            ->where('seccion_id', $seccionId)
            ->where('trimestre', $trimestre)
            ->avg('calificacion');

        return response()->json(['promedio' => round($promedio, 2)]);
    }
}