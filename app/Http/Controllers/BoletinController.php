<?php

namespace App\Http\Controllers;

use App\Models\Boletin;
use App\Models\Alumno;
use App\Models\Seccion;
use App\Models\Calificacion;
use Illuminate\Http\Request;
use Inertia\Inertia;

class BoletinController extends Controller
{
    public function index()
    {
        $boletines = Boletin::with('alumno', 'seccion')
            ->orderBy('trimestre', 'desc')
            ->orderBy('created_at', 'desc')
            ->paginate(15);

        return Inertia::render('Boletines/Index', [
            'boletines' => $boletines,
        ]);
    }

    public function create()
    {
        $secciones = Seccion::with('cicloLectivo', 'inscripciones.alumno')->get();

        return Inertia::render('Boletines/Create', [
            'secciones' => $secciones,
        ]);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'seccion_id' => 'required|exists:secciones,id',
            'trimestre' => 'required|in:1,2,3',
        ]);

        // Obtener todos los alumnos inscritos en la sección
        $inscripciones = Seccion::find($validated['seccion_id'])
            ->inscripciones()
            ->where('estado', 'activa')
            ->get();

        $boletinesCreados = 0;

        foreach ($inscripciones as $inscripcion) {
            $alumno = $inscripcion->alumno;

            // Obtener calificaciones del alumno para este trimestre
            $calificaciones = Calificacion::where('alumno_id', $alumno->id)
                ->where('seccion_id', $validated['seccion_id'])
                ->where('trimestre', $validated['trimestre'])
                ->get();

            if ($calificaciones->count() > 0) {
                $promedio = $calificaciones->avg('calificacion');
                $aprobado = $promedio >= 7; // Aprobado si promedio >= 7

                Boletin::updateOrCreate(
                    [
                        'alumno_id' => $alumno->id,
                        'seccion_id' => $validated['seccion_id'],
                        'trimestre' => $validated['trimestre'],
                    ],
                    [
                        'promedio_general' => round($promedio, 2),
                        'aprobado' => $aprobado,
                        'fecha_generacion' => now(),
                    ]
                );

                $boletinesCreados++;
            }
        }

        return redirect('/boletines')->with('success', "Se generaron $boletinesCreados boletines exitosamente.");
    }

    public function show(Boletin $boletin)
    {
        $calificaciones = Calificacion::where('alumno_id', $boletin->alumno_id)
            ->where('seccion_id', $boletin->seccion_id)
            ->where('trimestre', $boletin->trimestre)
            ->with('materia')
            ->get();

        return Inertia::render('Boletines/Show', [
            'boletin' => $boletin->load('alumno', 'seccion.cicloLectivo'),
            'calificaciones' => $calificaciones,
        ]);
    }

    public function edit(Boletin $boletin)
    {
        $calificaciones = Calificacion::where('alumno_id', $boletin->alumno_id)
            ->where('seccion_id', $boletin->seccion_id)
            ->where('trimestre', $boletin->trimestre)
            ->with('materia')
            ->get();

        return Inertia::render('Boletines/Edit', [
            'boletin' => $boletin->load('alumno', 'seccion'),
            'calificaciones' => $calificaciones,
        ]);
    }

    public function update(Request $request, Boletin $boletin)
    {
        $validated = $request->validate([
            'observaciones_generales' => 'nullable|string',
            'conducta' => 'nullable|in:excelente,muy_buena,buena,regular,deficiente',
            'observaciones_conducta' => 'nullable|string',
        ]);

        $boletin->update($validated);

        return redirect('/boletines')->with('success', 'Boletín actualizado exitosamente.');
    }

    public function destroy(Boletin $boletin)
    {
        $boletin->delete();
        return redirect('/boletines')->with('success', 'Boletín eliminado exitosamente.');
    }

    // Obtener boletines de un alumno
    public function porAlumno(Alumno $alumno)
    {
        $boletines = Boletin::where('alumno_id', $alumno->id)
            ->with('seccion.cicloLectivo')
            ->orderBy('trimestre', 'desc')
            ->get();

        return response()->json($boletines);
    }

    // Obtener boletines por sección y trimestre
    public function porSeccion($seccionId, $trimestre)
    {
        $boletines = Boletin::where('seccion_id', $seccionId)
            ->where('trimestre', $trimestre)
            ->with('alumno')
            ->orderBy('alumno_id')
            ->get();

        return response()->json($boletines);
    }
}