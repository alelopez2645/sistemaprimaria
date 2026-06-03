<?php

namespace App\Http\Controllers;

use App\Models\Auditoria;
use Illuminate\Http\Request;
use Inertia\Inertia;

class AuditoriaController extends Controller
{
    public function index(Request $request)
    {
        $query = Auditoria::with('usuario')->orderByDesc('created_at');

        if ($request->filled('modulo')) {
            $query->where('modulo', $request->modulo);
        }
        if ($request->filled('accion')) {
            $query->where('accion', $request->accion);
        }
        if ($request->filled('fecha_desde')) {
            $query->whereDate('created_at', '>=', $request->fecha_desde);
        }
        if ($request->filled('fecha_hasta')) {
            $query->whereDate('created_at', '<=', $request->fecha_hasta);
        }

        $registros = $query->paginate(25);

        $modulos = Auditoria::distinct()->pluck('modulo')->sort()->values();
        $acciones = Auditoria::distinct()->pluck('accion')->sort()->values();

        return Inertia::render('Auditoria/Index', [
            'registros'   => $registros,
            'modulos'     => $modulos,
            'acciones'    => $acciones,
            'filtros'     => $request->only(['modulo', 'accion', 'fecha_desde', 'fecha_hasta']),
        ]);
    }

    public function show(Auditoria $auditoria)
    {
        return Inertia::render('Auditoria/Show', [
            'registro' => $auditoria->load('usuario'),
        ]);
    }
}
