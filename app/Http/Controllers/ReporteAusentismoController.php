<?php

namespace App\Http\Controllers;

use App\Exports\AusentismoPersonalExport;
use App\Models\AsistenciaPersonal;
use App\Models\Personal;
use Barryvdh\DomPDF\Facade\Pdf;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;
use Inertia\Inertia;
use Maatwebsite\Excel\Facades\Excel;

/**
 * Reportes de ausentismo del personal — Etapa 1, alcance administrativo.
 *
 * CORRECCIÓN: se usa el gate 'ver-reportes' en lugar de 'realizar-backup'.
 * Director, Secretario y Admin TI pueden ver y exportar reportes.
 */
class ReporteAusentismoController extends Controller
{
    // ── Vista principal del reporte ───────────────────────────────────────────

    public function index(Request $request)
    {
        Gate::authorize('ver-reportes');   // ← CORREGIDO (antes: 'ver-auditoria')

        $mes        = $request->get('mes', today()->format('Y-m'));
        $personalId = $request->get('personal_id');

        $datos = $this->obtenerDatos($mes, $personalId);

        $personal = Personal::orderBy('apellido')
            ->get(['id', 'nombre', 'apellido', 'tipo', 'legajo']);

        return Inertia::render('Reportes/Ausentismo', [
            'datos'            => $datos,
            'personal'         => $personal,
            'mes'              => $mes,
            'filtroPersonalId' => $personalId,
        ]);
    }

    // ── Exportar PDF ──────────────────────────────────────────────────────────

    public function exportarPdf(Request $request)
    {
        Gate::authorize('ver-reportes');   // ← CORREGIDO (antes: 'realizar-backup')

        $mes        = $request->get('mes', today()->format('Y-m'));
        $personalId = $request->get('personal_id');

        $datos  = $this->obtenerDatos($mes, $personalId);
        $anio   = substr($mes, 0, 4);
        $mesNum = substr($mes, 5, 2);

        $pdf = Pdf::loadView('reportes.ausentismo-pdf', [
            'datos'  => $datos,
            'mes'    => $mes,
            'titulo' => "Reporte de ausentismo — {$mesNum}/{$anio}",
        ])->setPaper('a4', 'landscape');

        return $pdf->download("ausentismo_{$mes}.pdf");
    }

    // ── Exportar Excel ────────────────────────────────────────────────────────

    public function exportarExcel(Request $request)
    {
        Gate::authorize('ver-reportes');   // ← CORREGIDO (antes: 'realizar-backup')

        $mes        = $request->get('mes', today()->format('Y-m'));
        $personalId = $request->get('personal_id');

        $datos = $this->obtenerDatos($mes, $personalId);

        return Excel::download(
            new AusentismoPersonalExport($datos, $mes),
            "ausentismo_{$mes}.xlsx"
        );
    }

    // ── Datos ─────────────────────────────────────────────────────────────────

    private function obtenerDatos(string $mes, ?string $personalId): array
    {
        $anio   = (int) substr($mes, 0, 4);
        $mesNum = (int) substr($mes, 5, 2);

        $query = Personal::with(['asistencias' => function ($q) use ($anio, $mesNum) {
            $q->whereYear('fecha', $anio)->whereMonth('fecha', $mesNum);
        }])
        ->where('situacion_revista', '!=', 'jubilado')
        ->orderBy('apellido');

        if ($personalId) {
            $query->where('id', $personalId);
        }

        $personal = $query->get();

        return $personal->map(function ($p) {
            $asistencias = $p->asistencias;
            $total       = $asistencias->count();
            $conteo      = $asistencias->countBy('estado')->toArray();

            $presentes = $conteo['presente']           ?? 0;
            $ausentes  = ($conteo['ausente']           ?? 0)
                       + ($conteo['licencia_con_goce'] ?? 0)
                       + ($conteo['licencia_sin_goce'] ?? 0)
                       + ($conteo['articulo_medico']   ?? 0)
                       + ($conteo['paro']              ?? 0);
            $francos   = $conteo['franco']             ?? 0;

            $porcentajeAusentismo = $total > 0
                ? round(($ausentes / $total) * 100, 1)
                : 0;

            return [
                'id'                    => $p->id,
                'legajo'                => $p->legajo,
                'nombre'                => $p->apellido . ', ' . $p->nombre,
                'tipo'                  => $p->tipo,
                'total_dias'            => $total,
                'presentes'             => $presentes,
                'ausentes'              => $ausentes,
                'francos'               => $francos,
                'licencia_con_goce'     => $conteo['licencia_con_goce'] ?? 0,
                'licencia_sin_goce'     => $conteo['licencia_sin_goce'] ?? 0,
                'articulo_medico'       => $conteo['articulo_medico']   ?? 0,
                'paro'                  => $conteo['paro']              ?? 0,
                'porcentaje_ausentismo' => $porcentajeAusentismo,
                'alerta'                => $porcentajeAusentismo >= 20,
            ];
        })->toArray();
    }
}
