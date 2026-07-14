<?php

namespace App\Http\Controllers;

use App\Exports\AsistenciaPersonalDiaExport;
use App\Exports\AsistenciaPersonalMesExport;
use App\Http\Requests\StoreAsistenciaPersonalRequest;
use App\Models\AsistenciaPersonal;
use App\Models\Auditoria;
use App\Models\Feriado;
use App\Models\LicenciaPersonal;
use App\Models\Personal;
use Barryvdh\DomPDF\Facade\Pdf;
use Carbon\Carbon;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Maatwebsite\Excel\Facades\Excel;

class AsistenciaPersonalController extends Controller
{
    public function dashboard()
    {
        $hoy = today();

        $asistenciaHoy = AsistenciaPersonal::whereDate('fecha', $hoy)
            ->with('personal.usuario.role')
            ->get()
            ->groupBy('estado');

        $totalPersonalActivo = Personal::with('licencias')
            ->whereIn('situacion_revista', ['activo', 'licencia'])
            ->where(function ($q) use ($hoy) {
                $q->whereNull('fecha_baja')->orWhere('fecha_baja', '>=', $hoy);
            })
            ->get()
            ->filter(fn (Personal $p) => $p->esta_activo)
            ->count();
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

    // ── Exportar (dashboard del día) ──────────────────────────────────────────

    public function exportarExcel(Request $request)
    {
        $fecha = $request->get('fecha', today()->toDateString());

        $registros = AsistenciaPersonal::whereDate('fecha', $fecha)
            ->with('personal.usuario.role')
            ->get()
            ->sortBy(fn ($a) => $a->personal?->apellido);

        $nombreArchivo = $this->nombreArchivoDia($fecha, 'xlsx');

        return Excel::download(new AsistenciaPersonalDiaExport($registros, $fecha), $nombreArchivo);
    }

    public function exportarPdf(Request $request)
    {
        $fecha = $request->get('fecha', today()->toDateString());

        $registros = AsistenciaPersonal::whereDate('fecha', $fecha)
            ->with('personal.usuario.role')
            ->get()
            ->sortBy(fn ($a) => $a->personal?->apellido);

        $pdf = Pdf::loadView('pdf.asistencia-dia', [
            'registros' => $registros,
            'fecha'     => $fecha,
        ])->setPaper('a4', 'portrait');

        return $pdf->download($this->nombreArchivoDia($fecha, 'pdf'));
    }

    public function create()
    {
        $fecha      = request('fecha', today()->toDateString());
        $fechaCarbon = \Carbon\Carbon::parse($fecha);

        $personal = Personal::with(['usuario.role', 'licencias'])
            ->whereIn('situacion_revista', ['activo', 'licencia'])
            ->where(function ($q) use ($fecha) {
                $q->whereNull('fecha_baja')->orWhere('fecha_baja', '>=', $fecha);
            })
            ->orderBy('apellido')
            ->get()
            ->filter(function (Personal $p) use ($fechaCarbon) {
                // Si figura "en licencia" pero esa licencia no cubre la
                // fecha que se está registrando (porque ya terminó, o
                // porque aún no empezaba), se lo trata como personal
                // normal para esa fecha puntual.
                if ($p->situacion_revista !== 'licencia') {
                    return true;
                }

                $cubierta = $p->licencias->contains(
                    fn (LicenciaPersonal $l) => $l->estado === 'aprobada'
                        && $l->fecha_inicio->lte($fechaCarbon)
                        && $l->fecha_fin->gte($fechaCarbon)
                );

                return ! $cubierta;
            })
            ->values();

        $asistenciasDelDia = AsistenciaPersonal::whereDate('fecha', $fecha)
            ->pluck('estado', 'personal_id')
            ->toArray();

        $feriado = \App\Models\Feriado::whereDate('fecha', $fecha)->first();

        return Inertia::render('Asistencia/Create', [
            'personal'          => $personal,
            'fecha'             => $fecha,
            'asistenciasDelDia' => $asistenciasDelDia,
            'esFinDeSemana'     => $fechaCarbon->isWeekend(),
            'feriado'           => $feriado,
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

        $inicioMes  = \Carbon\Carbon::createFromFormat('Y-m', $mes)->startOfMonth();
        $finMes     = $inicioMes->copy()->endOfMonth();
        $diasEnMes  = $inicioMes->daysInMonth;

        $filasQuery = Personal::with('usuario.role')->orderBy('apellido');
        if ($personalId) {
            $filasQuery->where('id', $personalId);
        }
        $personal = $filasQuery->get();

        $asistenciasDelMes = AsistenciaPersonal::whereBetween('fecha', [
                $inicioMes->toDateString(),
                $finMes->toDateString(),
            ])
            ->when($personalId, fn ($q) => $q->where('personal_id', $personalId))
            ->get();

        // Matriz: matriz[personal_id][dia] = estado
        $matriz = [];
        foreach ($asistenciasDelMes as $a) {
            $dia = \Carbon\Carbon::parse($a->fecha)->day;
            $matriz[$a->personal_id][$dia] = $a->estado;
        }

        // Feriados/asuetos del mes: feriadosDelMes[dia] = { descripcion, tipo }
        $feriadosDelMes = Feriado::whereBetween('fecha', [
                $inicioMes->toDateString(),
                $finMes->toDateString(),
            ])
            ->get()
            ->mapWithKeys(fn ($f) => [
                $f->fecha->day => ['descripcion' => $f->descripcion, 'tipo' => $f->tipo],
            ]);

        return Inertia::render('Asistencia/Index', [
            'personal'         => $personal,
            'personalListado'  => Personal::orderBy('apellido')->get(['id', 'nombre', 'apellido']),
            'matriz'           => $matriz,
            'feriadosDelMes'   => $feriadosDelMes,
            'diasEnMes'        => $diasEnMes,
            'mes'              => $mes,
            'personalIdFiltro' => $personalId,
        ]);
    }

    // ── Exportar (grilla mensual del Historial) ───────────────────────────────

    public function exportarExcelMes(Request $request)
    {
        [$personal, $matriz, $diasEnMes, $mes, $feriadosDelMes, $inicioMes] = $this->datosParaExportarMes($request);

        $nombreArchivo = $this->nombreArchivoMes($inicioMes, 'xlsx');

        return Excel::download(
            new AsistenciaPersonalMesExport($personal, $matriz, $diasEnMes, $mes, $feriadosDelMes),
            $nombreArchivo
        );
    }

    public function exportarPdfMes(Request $request)
    {
        [$personal, $matriz, $diasEnMes, $mes, $feriadosDelMes, $inicioMes] = $this->datosParaExportarMes($request);

        $diasNoLaborables = 0;
        for ($dia = 1; $dia <= $diasEnMes; $dia++) {
            $esFinde = in_array($inicioMes->copy()->day($dia)->dayOfWeek, [Carbon::SUNDAY, Carbon::SATURDAY]);
            if ($esFinde || isset($feriadosDelMes[$dia])) {
                $diasNoLaborables++;
            }
        }

        $pdf = Pdf::loadView('pdf.asistencia-mes', [
            'personal'         => $personal,
            'matriz'           => $matriz,
            'dias'             => range(1, $diasEnMes),
            'mes'              => $mes,
            'inicioMes'        => $inicioMes,
            'feriadosDelMes'   => $feriadosDelMes,
            'diasEnMes'        => $diasEnMes,
            'diasNoLaborables' => $diasNoLaborables,
            'diasLaborables'   => $diasEnMes - $diasNoLaborables,
        ])->setPaper('a4', 'landscape');

        return $pdf->download($this->nombreArchivoMes($inicioMes, 'pdf'));
    }

    /**
     * Nombre de archivo legible: "Asistencia_10_Julio_2026.xlsx".
     */
    private function nombreArchivoDia(string $fecha, string $extension): string
    {
        $dia = Carbon::parse($fecha)->locale('es');

        return 'Asistencia_' . $dia->day . '_' . ucfirst($dia->translatedFormat('F')) . '_' . $dia->year . '.' . $extension;
    }

    /**
     * Nombre de archivo legible: "Asistencia_Julio_2026.xlsx" en vez de
     * "asistencia_2026-07.xlsx".
     */
    private function nombreArchivoMes(Carbon $inicioMes, string $extension): string
    {
        $mesNombre = ucfirst($inicioMes->locale('es')->translatedFormat('F'));

        return "Asistencia_{$mesNombre}_{$inicioMes->year}.{$extension}";
    }

    private function datosParaExportarMes(Request $request): array
    {
        $mes        = $request->get('mes', today()->format('Y-m'));
        $personalId = $request->get('personal_id');

        $inicioMes = Carbon::createFromFormat('Y-m', $mes)->startOfMonth();
        $finMes    = $inicioMes->copy()->endOfMonth();
        $diasEnMes = $inicioMes->daysInMonth;

        $personal = Personal::with('usuario.role')
            ->when($personalId, fn ($q) => $q->where('id', $personalId))
            ->orderBy('apellido')
            ->get();

        $asistenciasDelMes = AsistenciaPersonal::whereBetween('fecha', [
                $inicioMes->toDateString(),
                $finMes->toDateString(),
            ])
            ->when($personalId, fn ($q) => $q->where('personal_id', $personalId))
            ->get();

        $matriz = [];
        foreach ($asistenciasDelMes as $a) {
            $dia = Carbon::parse($a->fecha)->day;
            $matriz[$a->personal_id][$dia] = $a->estado;
        }

        $feriadosDelMes = Feriado::whereBetween('fecha', [
                $inicioMes->toDateString(),
                $finMes->toDateString(),
            ])
            ->get()
            ->mapWithKeys(fn ($f) => [
                $f->fecha->day => ['descripcion' => $f->descripcion, 'tipo' => $f->tipo],
            ])
            ->toArray();

        return [$personal, $matriz, $diasEnMes, $mes, $feriadosDelMes, $inicioMes];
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
