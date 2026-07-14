<?php

namespace App\Http\Controllers;

use App\Http\Requests\StoreConsultaPublicaRequest;
use App\Mail\NuevaConsultaPublicaMail;
use App\Models\ConsultaPublica;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Mail;
use Inertia\Inertia;

class ConsultaPublicaController extends Controller
{
    // ── Recibir consulta desde el mensajero de la landing (público, sin login) ──

    public function store(StoreConsultaPublicaRequest $request)
    {
        // Honeypot: si el campo oculto "sitio_web" viene con contenido, es un bot.
        // Respondemos como si todo hubiera salido bien, pero no guardamos nada.
        if (filled($request->input('sitio_web'))) {
            return response()->json(['ok' => true]);
        }

        $consulta = ConsultaPublica::create([
            'nombre'   => $request->nombre,
            'email'    => $request->email,
            'telefono' => $request->telefono,
            'mensaje'  => $request->mensaje,
            'motivo'   => $request->motivo,
            'ip'       => $request->ip(),
        ]);

        $destinatarios = User::whereHas('role', fn ($q) => $q->whereIn('nombre', ['DIRECTOR', 'SECRETARIO']))
            ->where('activo', true)
            ->pluck('email');

        foreach ($destinatarios as $email) {
            Mail::to($email)->queue(new NuevaConsultaPublicaMail($consulta));
        }

        return response()->json([
            'ok' => true,
            'nombre' => $consulta->nombre,
        ]);
    }

    // ── Panel interno: listado para Director / Secretario ────────────────────

    public function index()
    {
        $this->autorizarStaffAdmisiones();

        $consultas = ConsultaPublica::with('atendidoPor')
            ->orderByRaw("estado = 'pendiente' desc")
            ->orderByDesc('created_at')
            ->paginate(20);

        return Inertia::render('ConsultasPublicas/Index', [
            'consultas' => $consultas,
            'pendientes' => ConsultaPublica::pendientes()->count(),
        ]);
    }

    public function marcarAtendida(ConsultaPublica $consulta)
    {
        $this->autorizarStaffAdmisiones();

        $consulta->marcarAtendida(auth()->id());

        return back()->with('success', 'Consulta marcada como atendida.');
    }

    private function autorizarStaffAdmisiones(): void
    {
        $rol = auth()->user()?->role?->nombre;

        abort_unless(in_array($rol, ['DIRECTOR', 'SECRETARIO']), 403);
    }
}
