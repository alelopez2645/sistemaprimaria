<?php

namespace App\Http\Controllers;

use App\Http\Controllers\Concerns\AutorizaGamificacion;
use App\Models\Alumno;
use App\Models\Juego;
use App\Models\Seccion;
use Illuminate\Http\Request;
use Inertia\Inertia;

class JuegoController extends Controller
{
    use AutorizaGamificacion;

    /** Galería del alumno (sistema interno). */
    public function galeria(Request $request)
    {
        $alumnoId    = $request->query('alumno_id');
        $alumno      = Alumno::with('inscripciones.seccion')->findOrFail($alumnoId);

        $this->autorizarAccesoAAlumno($alumno);

        $inscripcion = $alumno->inscripciones()
            ->with('seccion')
            ->whereHas('seccion.cicloLectivo', fn($q) => $q->where('estado', 'activo'))
            ->latest()->first();

        if (! $inscripcion) {
            return Inertia::render('Juegos/SinJuegos', ['alumno' => $alumno]);
        }

        $seccion = $inscripcion->seccion;
        $grado   = $seccion->grado;

        $juegos = Juego::whereHas('secciones', fn($q) => $q->where('secciones.id', $seccion->id))
            ->where('grado_minimo', '<=', $grado)
            ->where('grado_maximo', '>=', $grado)
            ->where('activo', true)
            ->get();

        return Inertia::render('Juegos/Galeria', [
            'alumno'  => $alumno,
            'seccion' => $seccion,
            'juegos'  => $juegos,
        ]);
    }

    /**
     * Cargar un juego específico.
     * Acepta ?returnUrl= para mostrar botón "← Volver" (usado desde el portal).
     */
    public function jugar(Request $request, Juego $juego)
    {
        $alumnoId  = $request->query('alumno_id');
        $alumno    = Alumno::findOrFail($alumnoId);

        $this->autorizarAccesoAAlumno($alumno);

        $returnUrl = $request->query('returnUrl'); // ej: /portal-familias/alumno/5/juegos

        return Inertia::render('Juegos/Jugar', [
            'juego'     => $juego,
            'alumno'    => $alumno,
            'returnUrl' => $returnUrl ? urldecode($returnUrl) : null,
        ]);
    }

    /** Panel del docente: gestionar juegos de su sección. */
    public function panelDocente()
    {
        $this->exigirRol(['DOCENTE']);

        $personal = auth()->user()->personal;

        if (! $personal) {
            abort(403, 'Tu usuario docente no tiene un legajo de personal asociado.');
        }

        $secciones = Seccion::with(['cicloLectivo', 'materias', 'juegos'])
            ->where('docente_titular_id', $personal->id)
            ->whereHas('cicloLectivo', fn($q) => $q->where('estado', 'activo'))
            ->get();

        $todosLosJuegos = Juego::where('activo', true)->get()->groupBy('grado_minimo');

        return Inertia::render('Juegos/PanelDocente', [
            'secciones'      => $secciones,
            'todosLosJuegos' => $todosLosJuegos,
        ]);
    }

    /** Panel del Director: gestionar juegos de cualquier sección. */
    public function panelDirector()
    {
        $this->exigirRol(['DIRECTOR', 'ADMIN_TI', 'SECRETARIO']);

        $secciones = Seccion::with(['cicloLectivo', 'juegos'])
            ->whereHas('cicloLectivo', fn($q) => $q->where('estado', 'activo'))
            ->orderBy('grado')->orderBy('division')
            ->get();

        $juegos = Juego::where('activo', true)
            ->orderBy('grado_minimo')
            ->get()
            ->groupBy('grado_minimo');

        return Inertia::render('Juegos/PanelDirector', [
            'secciones' => $secciones,
            'juegos'    => $juegos,
        ]);
    }
}
