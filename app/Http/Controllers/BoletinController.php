<?php

namespace App\Http\Controllers;

use App\Models\Auditoria;
use App\Models\Boletin;
use App\Models\Alumno;
use App\Models\Calificacion;
use App\Models\CicloLectivo;
use App\Models\Seccion;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;
use Barryvdh\DomPDF\Facade\Pdf;

/**
 * BoletinController — VERSIÓN CORREGIDA
 * ----------------------------------------
 * Cambios respecto a la versión original:
 *
 *  1. `trimestre` reemplazado por `periodo` (bim1|bim2|bim3|bim4|final|if1|if2).
 *  2. Umbral de aprobación obtenido de `configuracion_asistencia.umbral_aprobacion`
 *     en lugar de hardcodear el 7.
 *  3. Solo promedia calificaciones de escala numérica (ignora MB/B/R/I).
 *  4. Pasa etiquetas de período al frontend.
 */
class BoletinController extends Controller
{
    public function index()
    {
        $boletines = Boletin::with('alumno', 'seccion.cicloLectivo')
            ->orderByDesc('created_at')
            ->paginate(15);

        return Inertia::render('Boletines/Index', [
            'boletines' => $boletines,
            'periodos'  => CicloLectivo::PERIODOS,
        ]);
    }

    public function create()
    {
        $secciones = Seccion::with('cicloLectivo', 'inscripciones.alumno')
            ->whereHas('cicloLectivo', fn($q) => $q->where('estado', 'activo'))
            ->get();

        return Inertia::render('Boletines/Create', [
            'secciones' => $secciones,
            'periodos'  => CicloLectivo::PERIODOS,
        ]);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'seccion_id' => 'required|exists:secciones,id',
            'periodo'    => ['required', 'string', 'in:' . implode(',', array_keys(CicloLectivo::PERIODOS))],
        ]);

        // Umbral de aprobación configurable (default 7 si no está definido)
        $umbralAprobacion = DB::table('configuracion_asistencia')
            ->value('umbral_aprobacion') ?? 7.00;

        $inscripciones   = Seccion::find($validated['seccion_id'])
            ->inscripciones()
            ->where('estado', 'activa')
            ->get();

        $boletinesCreados = 0;

        foreach ($inscripciones as $inscripcion) {
            $alumno = $inscripcion->alumno;

            // Solo considerar calificaciones numéricas para el promedio
            $calificaciones = Calificacion::where('alumno_id', $alumno->id)
                ->where('seccion_id', $validated['seccion_id'])
                ->where('periodo', $validated['periodo'])
                ->where('escala', 'numerica')
                ->whereNotNull('calificacion')
                ->get();

            if ($calificaciones->count() > 0) {
                $promedio = $calificaciones->avg('calificacion');
                $aprobado = $promedio >= $umbralAprobacion;

                Boletin::updateOrCreate(
                    [
                        'alumno_id'  => $alumno->id,
                        'seccion_id' => $validated['seccion_id'],
                        'periodo'    => $validated['periodo'],
                    ],
                    [
                        'promedio_general' => round($promedio, 2),
                        'aprobado'         => $aprobado,
                        'fecha_generacion' => now(),
                    ]
                );
                $boletinesCreados++;
            }
        }

        return redirect('/boletines')
            ->with('success', "Se generaron {$boletinesCreados} boletines exitosamente.");
    }

    public function show(Boletin $boletin)
    {
        $calificaciones = Calificacion::where('alumno_id', $boletin->alumno_id)
            ->where('seccion_id', $boletin->seccion_id)
            ->where('periodo', $boletin->periodo)
            ->with('materia')
            ->get();

        return Inertia::render('Boletines/Show', [
            'boletin'        => $boletin->load('alumno', 'seccion.cicloLectivo'),
            'calificaciones' => $calificaciones,
            'periodos'       => CicloLectivo::PERIODOS,
        ]);
    }

    public function edit(Boletin $boletin)
    {
        $calificaciones = Calificacion::where('alumno_id', $boletin->alumno_id)
            ->where('seccion_id', $boletin->seccion_id)
            ->where('periodo', $boletin->periodo)
            ->with('materia')
            ->get();

        return Inertia::render('Boletines/Edit', [
            'boletin'        => $boletin->load('alumno', 'seccion'),
            'calificaciones' => $calificaciones,
            'periodos'       => CicloLectivo::PERIODOS,
        ]);
    }

    public function update(Request $request, Boletin $boletin)
    {
        $validated = $request->validate([
            'observaciones_generales' => 'nullable|string',
            'conducta'                => 'nullable|in:excelente,muy_buena,buena,regular,deficiente',
            'observaciones_conducta'  => 'nullable|string',
        ]);

        $boletin->update($validated);

        return redirect('/boletines')->with('success', 'Boletín actualizado exitosamente.');
    }

    public function destroy(Boletin $boletin)
    {
        $boletin->delete();
        return redirect('/boletines')->with('success', 'Boletín eliminado exitosamente.');
    }

    /** Descargar boletín en PDF */
    public function descargarPdf(Boletin $boletin)
    {
        $calificaciones = Calificacion::where('alumno_id', $boletin->alumno_id)
            ->where('seccion_id', $boletin->seccion_id)
            ->where('periodo', $boletin->periodo)
            ->with('materia')
            ->get();

        $boletin->load('alumno.tutores', 'seccion.cicloLectivo');

        $pdf = Pdf::loadView('pdf.boletin', [
            'boletin'        => $boletin,
            'calificaciones' => $calificaciones,
            'label_periodo'  => CicloLectivo::labelPeriodo($boletin->periodo),
        ])->setPaper('a4');

        $nombre = "boletin_{$boletin->alumno->legajo}_{$boletin->periodo}.pdf";

        Auditoria::registrar('boletines', 'descargar_pdf', $boletin->id, null, [
            'alumno_id' => $boletin->alumno_id,
            'periodo'   => $boletin->periodo,
        ]);

        return $pdf->download($nombre);
    }

    public function porAlumno(Alumno $alumno)
    {
        $boletines = Boletin::where('alumno_id', $alumno->id)
            ->with('seccion.cicloLectivo')
            ->orderByDesc('created_at')
            ->get();

        return response()->json($boletines);
    }

    public function porSeccion(int $seccionId, string $periodo)
    {
        $boletines = Boletin::where('seccion_id', $seccionId)
            ->where('periodo', $periodo)
            ->with('alumno')
            ->orderBy('alumno_id')
            ->get();

        return response()->json($boletines);
    }
}
