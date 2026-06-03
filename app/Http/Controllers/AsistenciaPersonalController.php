<?php

namespace App\Http\Controllers;

use App\Http\Requests\StoreAsistenciaPersonalRequest;
use App\Models\AsistenciaPersonal;
use App\Models\Auditoria;
use App\Models\Personal;
use Inertia\Inertia;

class AsistenciaPersonalController extends Controller
{
    public function dashboard()
    {
        $hoy = today();

        $asistenciaHoy = AsistenciaPersonal::whereDate('fecha', $hoy)
            ->with('personal.usuario.role')
            ->get()
            ->groupBy('estado');

        $totalPersonalActivo = Personal::where('situacion_revista', 'activo')->count();
        $totalRegistradoHoy  = AsistenciaPersonal::whereDate('fecha', $hoy)->count();
        $faltanRegistrar     = $totalPersonalActivo - $totalRegistradoHoy;

        return Inertia::render('Asistencia/Dashboard', [
            'asistenciaHoy'       => $asistenciaHoy,
            'totalPersonalActivo' => $totalPersonalActivo,
            'totalRegistradoHoy'  => $totalRegistradoHoy,
            'faltanRegistrar'     => $faltanRegistrar,
            'hoy'                 => $hoy->format('Y-m-d'),
        ]);
    }

    public function create()
    {
        $fecha    = request('fecha', today()->toDateString());
        $personal = Personal::with('usuario.role')
            ->where('situacion_revista', 'activo')
            ->orderBy('apellido')
            ->get();

        $asistenciasDelDia = AsistenciaPersonal::whereDate('fecha', $fecha)
            ->pluck('estado', 'personal_id')
            ->toArray();

        return Inertia::render('Asistencia/Create', [
            'personal'          => $personal,
            'fecha'             => $fecha,
            'asistenciasDelDia' => $asistenciasDelDia,
        ]);
    }

    // ── Ahora usa StoreAsistenciaPersonalRequest ──────────────────────────────
    public function store(StoreAsistenciaPersonalRequest $request)
    {
        $validated = $request->validated();

        foreach ($validated['asistencias'] as $asistencia) {
            $anterior = AsistenciaPersonal::where('personal_id', $asistencia['personal_id'])
                ->whereDate('fecha', $validated['fecha'])
                ->first();

            $registro = AsistenciaPersonal::updateOrCreate(
                [
                    'personal_id' => $asistencia['personal_id'],
                    'fecha'       => $validated['fecha'],
                ],
                [
                    'estado'         => $asistencia['estado'],
                    'observacion'    => $asistencia['observacion'] ?? null,
                    'registrada_por' => auth()->id(),
                ]
            );

            if ($anterior && $anterior->estado !== $registro->estado) {
                Auditoria::registrar(
                    'asistencia_personal',
                    'modificar',
                    $registro->id,
                    ['estado' => $anterior->estado],
                    ['estado' => $registro->estado]
                );
            } elseif (! $anterior) {
                Auditoria::registrar('asistencia_personal', 'registrar', $registro->id);
            }
        }

        return redirect()->route('asistencia.index')
            ->with('success', 'Asistencia registrada exitosamente.');
    }

    public function index()
    {
        $mes        = request('mes', today()->format('Y-m'));
        $personalId = request('personal_id');

        $query = AsistenciaPersonal::with('personal.usuario.role')
            ->whereYear('fecha',  substr($mes, 0, 4))
            ->whereMonth('fecha', substr($mes, 5, 2));

        if ($personalId) {
            $query->where('personal_id', $personalId);
        }

        $asistencias = $query->orderBy('fecha', 'desc')->paginate(20);
        $personal    = Personal::orderBy('apellido')->get();

        return Inertia::render('Asistencia/Index', [
            'asistencias'      => $asistencias,
            'personal'         => $personal,
            'mes'              => $mes,
            'personalIdFiltro' => $personalId,
        ]);
    }

    public function reportePorPersona($personalId)
    {
        $personal = Personal::with('usuario.role', 'asistencias')->findOrFail($personalId);

        $mes    = request('mes', today()->format('Y-m'));
        $año    = substr($mes, 0, 4);
        $mesNum = substr($mes, 5, 2);

        $asistenciasDelMes = $personal->asistencias()
            ->whereYear('fecha',  $año)
            ->whereMonth('fecha', $mesNum)
            ->orderBy('fecha')
            ->get();

        $totalDias            = $asistenciasDelMes->count();
        $presenteDias         = $asistenciasDelMes->where('estado', 'presente')->count();
        $ausenteDias          = $asistenciasDelMes->where('estado', 'ausente')->count();
        $porcentajeAsistencia = $totalDias > 0 ? round(($presenteDias / $totalDias) * 100, 2) : 0;

        return Inertia::render('Asistencia/ReportePorPersona', [
            'personal'          => $personal,
            'asistenciasDelMes' => $asistenciasDelMes,
            'mes'               => $mes,
            'estadisticas'      => [
                'totalDias'            => $totalDias,
                'presenteDias'         => $presenteDias,
                'ausenteDias'          => $ausenteDias,
                'porcentajeAsistencia' => $porcentajeAsistencia,
            ],
        ]);
    }
}
