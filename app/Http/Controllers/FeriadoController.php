<?php

namespace App\Http\Controllers;

use App\Models\Feriado;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Inertia\Inertia;

class FeriadoController extends Controller
{
    public function index()
    {
        $this->authorize('viewAny', Feriado::class);

        $anio = request('anio', now()->year);

        $feriados = Feriado::whereYear('fecha', $anio)
            ->orderBy('fecha')
            ->get();

        return Inertia::render('Asistencia/Feriados', [
            'feriados' => $feriados,
            'anio'     => (int) $anio,
        ]);
    }

    public function store(Request $request)
    {
        $this->authorize('create', Feriado::class);

        $validated = $request->validate([
            'fecha'       => ['required', 'date', Rule::unique('feriados', 'fecha')],
            'descripcion' => ['required', 'string', 'max:255'],
            'tipo'        => ['required', Rule::in(['feriado', 'asueto', 'otro'])],
        ], [
            'fecha.unique' => 'Ya hay un día no laborable cargado en esa fecha.',
        ]);

        Feriado::create($validated);

        return redirect()->back()->with('success', 'Día no laborable agregado.');
    }

    public function destroy(Feriado $feriado)
    {
        $this->authorize('delete', $feriado);

        $feriado->delete();

        return redirect()->back()->with('success', 'Día no laborable eliminado.');
    }
}
