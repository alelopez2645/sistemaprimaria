<?php

namespace App\Http\Controllers;

use App\Exports\NotificacionExport;
use App\Models\Notificacion;
use App\Models\User;
use Barryvdh\DomPDF\Facade\Pdf;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Inertia\Inertia;
use Maatwebsite\Excel\Facades\Excel;

class NotificacionController extends Controller
{
    /**
     * Roles que pueden enviar notificaciones a cualquier usuario. El resto
     * del personal (docentes, etc.) solo puede escribirle a estos roles.
     */
    private const ROLES_DIRECTIVOS = ['DIRECTOR', 'SECRETARIO', 'ADMIN_TI'];

    private const MIMES_PERMITIDOS = 'pdf,jpg,jpeg,png,webp';
    private const TAMANO_MAX_KB    = 10240; // 10 MB

    private function puedeEnviarATodos(): bool
    {
        return in_array(auth()->user()->role?->nombre, self::ROLES_DIRECTIVOS);
    }

    public function index(Request $request)
    {
        // Se listan ambas bandejas en la misma pantalla: primero las
        // enviadas y, debajo, las recibidas. Cada una pagina por su cuenta
        // (page names distintos para no pisarse entre sí).
        $enviadas = Notificacion::with(['emisor.role', 'receptor.role'])
            ->where('emisor_id', auth()->id())
            ->orderByDesc('created_at')
            ->paginate(10, ['*'], 'pagina_enviadas')
            ->withQueryString();

        $recibidas = Notificacion::with(['emisor.role', 'receptor.role'])
            ->where('receptor_id', auth()->id())
            ->orderByDesc('created_at')
            ->paginate(10, ['*'], 'pagina_recibidas')
            ->withQueryString();

        Notificacion::where('receptor_id', auth()->id())
            ->whereNull('leida_at')
            ->update(['leida_at' => now()]);

        return Inertia::render('Notificaciones/Index', [
            'enviadas'          => $enviadas,
            'recibidas'         => $recibidas,
            'puedeEnviarATodos' => $this->puedeEnviarATodos(),
        ]);
    }

    // ── Exportar ────────────────────────────────────────────────────────────

    public function exportarExcel(Request $request)
    {
        $notificaciones = $this->consultaPropias()->get();

        return Excel::download(new NotificacionExport($notificaciones, auth()->id()), 'Notificaciones_' . now()->format('d-m-Y') . '.xlsx');
    }

    public function exportarPdf(Request $request)
    {
        $notificaciones = $this->consultaPropias()->get();

        $pdf = Pdf::loadView('pdf.notificaciones', [
            'notificaciones' => $notificaciones,
            'usuarioId'      => auth()->id(),
        ])->setPaper('a4', 'landscape');

        return $pdf->download('Notificaciones_' . now()->format('d-m-Y') . '.pdf');
    }

    /**
     * Notificaciones donde el usuario actual participa, ya sea como
     * emisor o receptor (enviadas + recibidas juntas para exportar).
     */
    private function consultaPropias()
    {
        return Notificacion::with(['emisor.role', 'receptor.role'])
            ->where(fn ($q) => $q->where('emisor_id', auth()->id())->orWhere('receptor_id', auth()->id()))
            ->orderByDesc('created_at');
    }

    public function create()
    {
        $puedeEnviarATodos = $this->puedeEnviarATodos();

        $usuarios = User::where('id', '!=', auth()->id())
            ->where('activo', true)
            ->when(
                ! $puedeEnviarATodos,
                fn ($q) => $q->whereHas('role', fn ($r) => $r->whereIn('nombre', self::ROLES_DIRECTIVOS))
            )
            ->with('role')
            ->orderBy('name')
            ->get(['id', 'name', 'role_id']);

        return Inertia::render('Notificaciones/Create', [
            'usuarios'          => $usuarios,
            'puedeEnviarATodos' => $puedeEnviarATodos,
        ]);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'receptor_id' => 'required|exists:users,id',
            'titulo'      => 'required|string|max:200',
            'mensaje'     => 'required|string|max:2000',
            'tipo'        => 'required|in:informacion,alerta,urgente',
            'documento'   => 'nullable|file|mimes:' . self::MIMES_PERMITIDOS . '|max:' . self::TAMANO_MAX_KB,
        ], [
            'documento.mimes' => 'Solo se aceptan archivos PDF, JPG, PNG o WEBP.',
            'documento.max'   => 'El archivo no puede superar los 10 MB.',
        ]);

        if (! $this->puedeEnviarATodos()) {
            $receptor = User::with('role')->find($validated['receptor_id']);
            if (! $receptor || ! in_array($receptor->role?->nombre, self::ROLES_DIRECTIVOS)) {
                return back()
                    ->withErrors(['receptor_id' => 'Solo podés enviar notificaciones a Dirección o Secretaría.'])
                    ->withInput();
            }
        }

        Notificacion::create(array_merge([
            'emisor_id'   => auth()->id(),
            'receptor_id' => $validated['receptor_id'],
            'titulo'      => $validated['titulo'],
            'mensaje'     => $validated['mensaje'],
            'tipo'        => $validated['tipo'],
        ], $this->guardarAdjuntoSiExiste($request)));

        return redirect('/notificaciones')->with('success', 'Notificación enviada correctamente.');
    }

    /**
     * Responde una notificación recibida. El receptor original pasa a ser
     * el emisor de la respuesta, y viceversa; queda enlazada como hija de
     * la notificación original para mostrar el hilo completo.
     */
    public function responder(Request $request, Notificacion $notificacion)
    {
        if ($notificacion->receptor_id !== auth()->id()) {
            abort(403);
        }

        if (! $notificacion->emisor_id) {
            return back()->withErrors(['mensaje' => 'Esta notificación no tiene un remitente al cual responder.']);
        }

        $validated = $request->validate([
            'mensaje'   => 'required|string|max:2000',
            'documento' => 'nullable|file|mimes:' . self::MIMES_PERMITIDOS . '|max:' . self::TAMANO_MAX_KB,
        ], [
            'documento.mimes' => 'Solo se aceptan archivos PDF, JPG, PNG o WEBP.',
            'documento.max'   => 'El archivo no puede superar los 10 MB.',
        ]);

        Notificacion::create(array_merge([
            'emisor_id'             => auth()->id(),
            'receptor_id'           => $notificacion->emisor_id,
            'notificacion_padre_id' => $notificacion->id,
            'titulo'                => str_starts_with($notificacion->titulo, 'Re: ') ? $notificacion->titulo : ('Re: ' . $notificacion->titulo),
            'mensaje'               => $validated['mensaje'],
            'tipo'                  => 'informacion',
        ], $this->guardarAdjuntoSiExiste($request)));

        return back()->with('success', 'Respuesta enviada correctamente.');
    }

    private function guardarAdjuntoSiExiste(Request $request): array
    {
        if (! $request->hasFile('documento')) {
            return [];
        }

        $archivo = $request->file('documento');
        $ruta    = $archivo->storeAs('notificaciones', Str::uuid() . '.' . $archivo->getClientOriginalExtension(), 'local');

        return [
            'archivo_ruta'   => $ruta,
            'archivo_nombre' => $archivo->getClientOriginalName(),
            'archivo_mime'   => $archivo->getMimeType(),
            'archivo_tamano' => $archivo->getSize(),
        ];
    }

    /**
     * Muestra el documento adjunto inline (sin forzar descarga). Solo el
     * emisor o el receptor de la notificación pueden verlo.
     */
    public function verDocumento(Notificacion $notificacion)
    {
        if (auth()->id() !== $notificacion->emisor_id && auth()->id() !== $notificacion->receptor_id) {
            abort(403);
        }

        if (! $notificacion->archivo_ruta || ! Storage::disk('local')->exists($notificacion->archivo_ruta)) {
            abort(404, 'El archivo ya no está disponible.');
        }

        return Storage::disk('local')->response(
            $notificacion->archivo_ruta,
            $notificacion->archivo_nombre,
            ['Content-Type' => $notificacion->archivo_mime],
            'inline'
        );
    }

    public function marcarLeida(Notificacion $notificacion)
    {
        if ($notificacion->receptor_id !== auth()->id()) {
            abort(403);
        }

        $notificacion->update(['leida_at' => now()]);

        return back()->with('success', 'Notificación marcada como leída.');
    }

    public function cantidadNoLeidas()
    {
        $cantidad = Notificacion::where('receptor_id', auth()->id())
            ->whereNull('leida_at')
            ->count();

        return response()->json(['cantidad' => $cantidad]);
    }
}
