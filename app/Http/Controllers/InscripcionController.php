<?php

namespace App\Http\Controllers;

use App\Models\Auditoria;
use App\Models\Alumno;
use App\Models\Inscripcion;
use App\Models\Seccion;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;

class InscripcionController extends Controller
{
    public function index(Request $request)
    {
        $query = Inscripcion::with(['alumno', 'seccion.cicloLectivo'])
            ->orderByDesc('fecha_inscripcion');

        if ($request->filled('seccion_id')) {
            $query->where('seccion_id', $request->seccion_id);
        }
        if ($request->filled('estado')) {
            $query->where('estado', $request->estado);
        }

        $inscripciones = $query->paginate(20);
        $secciones = Seccion::with('cicloLectivo')
            ->whereHas('cicloLectivo', fn($q) => $q->where('estado', 'activo'))
            ->get();

        return Inertia::render('Inscripciones/Index', [
            'inscripciones' => $inscripciones,
            'secciones'     => $secciones,
            'filtros'       => $request->only(['seccion_id', 'estado']),
        ]);
    }

    public function create()
    {
        $alumnos   = Alumno::where('activo', true)->orderBy('apellido')->get(['id', 'nombre', 'apellido', 'legajo']);
        $secciones = Seccion::with('cicloLectivo')
            ->whereHas('cicloLectivo', fn($q) => $q->where('estado', 'activo'))
            ->get();

        return Inertia::render('Inscripciones/Create', [
            'alumnos'   => $alumnos,
            'secciones' => $secciones,
        ]);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'alumno_id'         => 'required|exists:alumnos,id',
            'seccion_id'        => 'required|exists:secciones,id',
            'fecha_inscripcion' => 'required|date',
            'observaciones'     => 'nullable|string|max:500',
        ]);

        $seccion = Seccion::with('cicloLectivo')->find($validated['seccion_id']);
        $inscripcionActiva = Inscripcion::where('alumno_id', $validated['alumno_id'])
            ->where('estado', 'activa')
            ->whereHas('seccion', fn($q) =>
                $q->where('ciclo_lectivo_id', $seccion->ciclo_lectivo_id)
            )
            ->first();

        if ($inscripcionActiva) {
            return back()->withErrors([
                'alumno_id' => 'El alumno ya tiene una inscripción activa en este ciclo lectivo.',
            ]);
        }

        $inscripcion = Inscripcion::create($validated + ['estado' => 'activa']);
        Auditoria::registrar('inscripciones', 'crear', $inscripcion->id, null, $inscripcion->toArray());

        return redirect('/inscripciones')->with('success', 'Inscripción registrada correctamente.');
    }

    public function destroy(Inscripcion $inscripcion)
    {
        $anterior = $inscripcion->toArray();

        // CORRECCIÓN: usar DB::table() directamente para evitar que $fillable
        // o guards de Eloquent interfieran con el update del estado.
        DB::table('inscripciones')
            ->where('id', $inscripcion->id)
            ->update([
                'estado'     => 'retirada',
                'updated_at' => now(),
            ]);

        // Recargar para auditoría
        $inscripcion->refresh();
        Auditoria::registrar('inscripciones', 'retirar', $inscripcion->id, $anterior, $inscripcion->toArray());

        return redirect('/inscripciones')->with('success', 'Inscripción retirada correctamente.');
    }
}
