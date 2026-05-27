<?php

namespace App\Http\Controllers;

use App\Models\Personal;
use App\Models\AsistenciaPersonal;
use Carbon\Carbon;
use Illuminate\Http\Request;
use Inertia\Inertia;

class AsistenciaPersonalController extends Controller
{
    // Mostrar formulario de registro de asistencia
    public function create()
    {
        $fecha = request('fecha', today()->toDateString());
        $personal = Personal::with('usuario.role')
            ->where('situacion_revista', 'activo')
            ->orderBy('apellido')
            ->get();

        // Obtener asistencias del día
        $asistenciasDelDia = AsistenciaPersonal::whereDate('fecha', $fecha)
            ->pluck('estado', 'personal_id')
            ->toArray();

        return Inertia::render('Asistencia/Create', [
            'personal' => $personal,
            'fecha' => $fecha,
            'asistenciasDelDia' => $asistenciasDelDia,
        ]);
    }

    // Guardar asistencias
    public function store(Request $request)
    {
        $validated = $request->validate([
            'fecha' => 'required|date',
            'asistencias' => 'required|array',
            'asistencias.*.personal_id' => 'required|exists:personal,id',
            'asistencias.*.estado' => 'required|in:presente,ausente,licencia_con_goce,licencia_sin_goce,articulo_medico,franco,paro',
        ]);

        foreach ($validated['asistencias'] as $asistencia) {
            // Eliminar registro previo si existe
            AsistenciaPersonal::where('personal_id', $asistencia['personal_id'])
                ->whereDate('fecha', $validated['fecha'])
                ->delete();

            // Crear nuevo registro
            AsistenciaPersonal::create([
                'personal_id' => $asistencia['personal_id'],
                'fecha' => $validated['fecha'],
                'estado' => $asistencia['estado'],
                'registrada_por' => auth()->id(),
            ]);
        }

        return redirect('/asistencia')->with('success', 'Asistencia registrada exitosamente.');
    }

    // Listado de asistencias
    public function index()
    {
        $mes = request('mes', today()->format('Y-m'));
        $personalId = request('personal_id');

        $query = AsistenciaPersonal::with('personal.usuario.role')
            ->whereYear('fecha', substr($mes, 0, 4))
            ->whereMonth('fecha', substr($mes, 5, 2));

        if ($personalId) {
            $query->where('personal_id', $personalId);
        }

        $asistencias = $query->orderBy('fecha', 'desc')
            ->paginate(20);

        $personal = Personal::orderBy('apellido')->get();

        return Inertia::render('Asistencia/Index', [
            'asistencias' => $asistencias,
            'personal' => $personal,
            'mes' => $mes,
            'personalIdFiltro' => $personalId,
        ]);
    }

    // Reporte de asistencia por persona
    public function reportePorPersona($personalId)
    {
        $personal = Personal::with('usuario.role', 'asistencias')
            ->findOrFail($personalId);

        $mes = request('mes', today()->format('Y-m'));
        $año = substr($mes, 0, 4);
        $mesNum = substr($mes, 5, 2);

        // Obtener asistencias del mes
        $asistenciasDelMes = $personal->asistencias()
            ->whereYear('fecha', $año)
            ->whereMonth('fecha', $mesNum)
            ->get();

        // Calcular estadísticas
        $totalDias = $asistenciasDelMes->count();
        $presenteDias = $asistenciasDelMes->where('estado', 'presente')->count();
        $ausenteDias = $asistenciasDelMes->where('estado', 'ausente')->count();
        $porcentajeasistencia = $totalDias > 0 ? round(($presenteDias / $totalDias) * 100, 2) : 0;

        return Inertia::render('Asistencia/ReportePorPersona', [
            'personal' => $personal,
            'asistenciasDelMes' => $asistenciasDelMes,
            'mes' => $mes,
            'estadisticas' => [
                'totalDias' => $totalDias,
                'presenteDias' => $presenteDias,
                'ausenteDias' => $ausenteDias,
                'porcentajeAsistencia' => $porcentajeasistencia,
            ],
        ]);
    }

    // Dashboard de asistencia
    public function dashboard()
    {
        $hoy = today();
        $asistenciaHoy = AsistenciaPersonal::whereDate('fecha', $hoy)
            ->with('personal.usuario.role')
            ->get()
            ->groupBy('estado');

        $totalPersonalActivo = Personal::where('situacion_revista', 'activo')->count();
        $totalRegistradoHoy = AsistenciaPersonal::whereDate('fecha', $hoy)->count();
        $faltanRegistrar = $totalPersonalActivo - $totalRegistradoHoy;

        return Inertia::render('Asistencia/Dashboard', [
            'asistenciaHoy' => $asistenciaHoy,
            'totalPersonalActivo' => $totalPersonalActivo,
            'totalRegistradoHoy' => $totalRegistradoHoy,
            'faltanRegistrar' => $faltanRegistrar,
            'hoy' => $hoy->format('Y-m-d'),
        ]);
    }
}