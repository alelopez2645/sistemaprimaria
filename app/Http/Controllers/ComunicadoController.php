<?php

namespace App\Http\Controllers;

use App\Http\Requests\StoreComunicadoRequest;
use App\Models\Auditoria;
use App\Models\Comunicado;
use App\Models\ConfirmacionLectura;
use App\Models\Seccion;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Inertia\Inertia;

class ComunicadoController extends Controller
{
    // ── Index ─────────────────────────────────────────────────────────────────

    public function index()
    {
        $comunicados = Comunicado::with(['autor', 'seccion'])
            ->withCount('confirmaciones')
            ->orderByRaw('publicado_at IS NULL DESC') // borradores primero
            ->orderByDesc('created_at')
            ->paginate(20);

        return Inertia::render('Comunicados/Index', [
            'comunicados' => $comunicados,
        ]);
    }

    // ── Create / Store ────────────────────────────────────────────────────────

    public function create()
    {
        $secciones = Seccion::with('cicloLectivo')
            ->whereHas('cicloLectivo', fn ($q) => $q->where('estado', 'activo'))
            ->orderBy('grado')
            ->orderBy('division')
            ->get()
            ->map(fn ($s) => [
                'id'       => $s->id,
                'label'    => "{$s->grado}° {$s->division} – {$s->turno} ({$s->cicloLectivo->anio})",
                'grado'    => $s->grado,
                'division' => $s->division,
            ]);

        return Inertia::render('Comunicados/Create', [
            'secciones' => $secciones,
        ]);
    }

    public function store(StoreComunicadoRequest $request)
    {
        $personal  = auth()->user()->personal;
        $validated = $request->validated();

        // Adjunto PDF opcional
        $adjuntoPath = null;
        if ($request->hasFile('adjunto')) {
            $adjuntoPath = $request->file('adjunto')->store('comunicados', 'local');
        }

        $comunicado = Comunicado::create([
            'autor_id'              => $personal->id,
            'titulo'                => $validated['titulo'],
            'cuerpo'                => $validated['cuerpo'],
            'tipo'                  => $validated['tipo'],
            'alcance'               => $validated['alcance'],
            'grado_alcance'         => $validated['grado_alcance'] ?? null,
            'seccion_id'            => $validated['seccion_id'] ?? null,
            'requiere_confirmacion' => $validated['requiere_confirmacion'] ?? true,
            'adjunto_path'          => $adjuntoPath,
            'publicado_at'          => ($validated['publicar_ahora'] ?? false) ? now() : null,
        ]);

        Auditoria::registrar(
            'comunicados',
            'crear_comunicado',
            $comunicado->id,
            null,
            ['titulo' => $comunicado->titulo, 'alcance' => $comunicado->alcance, 'publicado' => !$comunicado->esBorrador()]
        );

        $msg = $comunicado->esBorrador()
            ? 'Comunicado guardado como borrador.'
            : 'Comunicado publicado correctamente.';

        return redirect()->route('comunicados.index')->with('success', $msg);
    }

    // ── Show (estado de confirmaciones) ──────────────────────────────────────

    public function show(Comunicado $comunicado)
    {
        $comunicado->load(['autor', 'seccion']);

        $confirmaciones = ConfirmacionLectura::where('comunicado_id', $comunicado->id)
            ->with(['tutor', 'alumno'])
            ->orderByDesc('confirmado_at')
            ->get();

        // Calcular cuántos tutores deberían confirmar (aproximado):
        // Para alcance institucional / grado / sección → tutores relacionados
        $totalDestinatarios = $this->calcularDestinatarios($comunicado);

        return Inertia::render('Comunicados/Show', [
            'comunicado'         => $comunicado,
            'confirmaciones'     => $confirmaciones,
            'totalDestinatarios' => $totalDestinatarios,
            'totalConfirmados'   => $confirmaciones->count(),
        ]);
    }

    // ── Publicar borrador ─────────────────────────────────────────────────────

    public function publicar(Comunicado $comunicado)
    {
        if (! $comunicado->esBorrador()) {
            return back()->with('error', 'El comunicado ya está publicado.');
        }

        $comunicado->update(['publicado_at' => now()]);

        Auditoria::registrar('comunicados', 'publicar_comunicado', $comunicado->id);

        return back()->with('success', 'Comunicado publicado.');
    }

    // ── Destroy ───────────────────────────────────────────────────────────────

    public function destroy(Comunicado $comunicado)
    {
        // Solo se pueden eliminar borradores
        if (! $comunicado->esBorrador()) {
            return back()->with('error', 'No se pueden eliminar comunicados publicados.');
        }

        if ($comunicado->adjunto_path) {
            Storage::disk('local')->delete($comunicado->adjunto_path);
        }

        Auditoria::registrar('comunicados', 'eliminar_comunicado', $comunicado->id, [
            'titulo' => $comunicado->titulo,
        ]);

        $comunicado->delete();

        return redirect()->route('comunicados.index')->with('success', 'Borrador eliminado.');
    }

    // ── Descargar adjunto ─────────────────────────────────────────────────────

    public function descargarAdjunto(Comunicado $comunicado)
    {
        if (! $comunicado->adjunto_path || ! Storage::disk('local')->exists($comunicado->adjunto_path)) {
            abort(404, 'Adjunto no encontrado.');
        }

        return Storage::disk('local')->download(
            $comunicado->adjunto_path,
            "{$comunicado->titulo}.pdf"
        );
    }

    // ── Helpers privados ──────────────────────────────────────────────────────

    private function calcularDestinatarios(Comunicado $comunicado): int
    {
        try {
            $query = \DB::table('alumnos_tutores')
                ->join('inscripciones', 'alumnos_tutores.alumno_id', '=', 'inscripciones.alumno_id')
                ->join('secciones', 'inscripciones.seccion_id', '=', 'secciones.id')
                ->where('inscripciones.estado', 'activa');

            if ($comunicado->alcance === 'grado') {
                $query->where('secciones.grado', $comunicado->grado_alcance);
            } elseif ($comunicado->alcance === 'seccion') {
                $query->where('secciones.id', $comunicado->seccion_id);
            }

            return $query->distinct()->count('alumnos_tutores.tutor_id');
        } catch (\Throwable) {
            return 0;
        }
    }
}
