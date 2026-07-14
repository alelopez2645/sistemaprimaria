<?php

namespace App\Http\Controllers;

use App\Http\Requests\StoreLicenciaPersonalRequest;
use App\Models\Auditoria;
use App\Models\LicenciaPersonal;
use App\Models\Personal;
use App\Exports\LicenciaExport;
use App\Services\EncriptacionService;
use Barryvdh\DomPDF\Facade\Pdf;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Log;
use Inertia\Inertia;
use Maatwebsite\Excel\Facades\Excel;

class LicenciaPersonalController extends Controller
{
    public function __construct(
        private readonly EncriptacionService $encriptacionService
    ) {}

    public function index(Request $request)
    {
        $this->authorize('viewAny', LicenciaPersonal::class);

        $licencias = $this->consultaConFiltros($request)->paginate(15)->withQueryString();
        $personal  = Personal::orderBy('apellido')->get(['id', 'nombre', 'apellido']);

        return Inertia::render('Licencias/Index', [
            'licencias'        => $licencias,
            'personal'         => $personal,
            'estadoFiltro'     => $request->estado,
            'personalIdFiltro' => $request->personal_id,
        ]);
    }

    // ── Exportar ────────────────────────────────────────────────────────────

    public function exportarExcel(Request $request)
    {
        $this->authorize('viewAny', LicenciaPersonal::class);

        $licencias = $this->consultaConFiltros($request)->get();

        return Excel::download(new LicenciaExport($licencias), 'Licencias_' . now()->format('d-m-Y') . '.xlsx');
    }

    public function exportarPdf(Request $request)
    {
        $this->authorize('viewAny', LicenciaPersonal::class);

        $licencias = $this->consultaConFiltros($request)->get();

        $pdf = Pdf::loadView('pdf.licencias', ['licencias' => $licencias])
            ->setPaper('a4', 'landscape');

        return $pdf->download('Licencias_' . now()->format('d-m-Y') . '.pdf');
    }

    private function consultaConFiltros(Request $request)
    {
        $query = LicenciaPersonal::with(['personal', 'solicitadaPor', 'aprobadaPor'])
            ->orderByDesc('created_at');

        if ($request->filled('estado')) {
            $query->where('estado', $request->estado);
        }
        if ($request->filled('personal_id')) {
            $query->where('personal_id', $request->personal_id);
        }

        return $query;
    }

    public function create()
    {
        $this->authorize('create', LicenciaPersonal::class);

        $personal = Personal::where('situacion_revista', 'activo')
            ->orderBy('apellido')
            ->get(['id', 'nombre', 'apellido', 'legajo']);

        return Inertia::render('Licencias/Create', [
            'personal' => $personal,
        ]);
    }

    public function store(StoreLicenciaPersonalRequest $request)
    {
        $this->authorize('create', LicenciaPersonal::class);

        $validated    = $request->validated();
        $adjunto_url  = null;
        $adjunto_hash = null;

        if ($request->hasFile('adjunto')) {
            $archivoEncriptado = $this->encriptacionService->encriptarYAlmacenar(
                $request->file('adjunto'),
                'licencias',
                $request->file('adjunto')->getClientOriginalName()
            );
            $adjunto_url  = $archivoEncriptado['ruta'];
            $adjunto_hash = $archivoEncriptado['hash'];
        }

        $licencia = LicenciaPersonal::create([
            'personal_id'    => $validated['personal_id'],
            'tipo'           => $validated['tipo'],
            'fecha_inicio'   => $validated['fecha_inicio'],
            'fecha_fin'      => $validated['fecha_fin'],
            'motivo'         => $validated['motivo'],
            'adjunto_url'    => $adjunto_url,
            'adjunto_hash'   => $adjunto_hash,
            'estado'         => 'solicitada',
            'solicitada_por' => auth()->id(),
        ]);

        Auditoria::registrar('licencias', 'crear', $licencia->id, null, $licencia->toArray());

        return redirect('/licencias')->with('success', 'Licencia solicitada correctamente.');
    }

    public function show(LicenciaPersonal $licencia)
    {
        $this->authorize('view', $licencia);

        return Inertia::render('Licencias/Show', [
            'licencia' => $licencia->load(['personal', 'solicitadaPor', 'aprobadaPor']),
        ]);
    }

    public function aprobar(Request $request, LicenciaPersonal $licencia)
    {
        $this->authorize('aprobar', $licencia);

        if ($licencia->estado !== 'solicitada') {
            return back()->with('error', 'La licencia ya fue procesada.');
        }

        $anterior = $licencia->toArray();

        $licencia->update([
            'estado'       => 'aprobada',
            'aprobada_por' => auth()->id(),
        ]);

        $licencia->personal->update(['situacion_revista' => 'licencia']);

        Auditoria::registrar('licencias', 'aprobar', $licencia->id, $anterior, $licencia->fresh()->toArray());

        return redirect('/licencias')->with('success', 'Licencia aprobada correctamente.');
    }

    public function rechazar(Request $request, LicenciaPersonal $licencia)
    {
        $this->authorize('rechazar', $licencia);

        $request->validate([
            'motivo_rechazo' => ['required', 'string', 'max:500'],
        ]);

        if ($licencia->estado !== 'solicitada') {
            return back()->with('error', 'La licencia ya fue procesada.');
        }

        $anterior = $licencia->toArray();

        $licencia->update([
            'estado'         => 'rechazada',
            'aprobada_por'   => auth()->id(),
            'motivo_rechazo' => $request->motivo_rechazo,
        ]);

        Auditoria::registrar('licencias', 'rechazar', $licencia->id, $anterior, $licencia->fresh()->toArray());

        return redirect('/licencias')->with('success', 'Licencia rechazada.');
    }

    public function destroy(LicenciaPersonal $licencia)
    {
        $this->authorize('delete', $licencia);

        if ($licencia->adjunto_url) {
            $this->encriptacionService->eliminar($licencia->adjunto_url);
        }

        Auditoria::registrar('licencias', 'eliminar', $licencia->id, $licencia->toArray(), null);
        $licencia->delete();

        return redirect('/licencias')->with('success', 'Licencia eliminada.');
    }

    public function descargarAdjunto(LicenciaPersonal $licencia)
    {
        $this->authorize('view', $licencia);

        if (! $licencia->adjunto_url) {
            return back()->with('error', 'La licencia no tiene adjunto.');
        }

        try {
            $archivo = $this->encriptacionService->desencriptarParaDescargar($licencia->adjunto_url);

            return response()->streamDownload(
                fn () => print($archivo['contenido']),
                $archivo['nombre'],
                [
                    'Content-Type'  => $archivo['mime_type'],
                    'Cache-Control' => 'no-cache, no-store, must-revalidate',
                    'Pragma'        => 'no-cache',
                    'Expires'       => '0',
                ]
            );
        } catch (\Exception $e) {
            Log::error("Error al descargar adjunto de licencia #{$licencia->id}: {$e->getMessage()}");
            return back()->with('error', 'Error al descargar el archivo.');
        }
    }
}