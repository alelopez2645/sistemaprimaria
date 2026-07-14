<?php
namespace App\Http\Controllers;

use App\Http\Controllers\Concerns\AutorizaGamificacion;
use App\Models\Juego;
use App\Models\Seccion;
use Illuminate\Http\Request;

class HabilitacionJuegoController extends Controller
{
    use AutorizaGamificacion;

    /**
     * Toggle: habilita o deshabilita un juego para una sección.
     */
    public function toggle(Request $request)
    {
        $request->validate([
            'juego_id'   => 'required|exists:juegos,id',
            'seccion_id' => 'required|exists:secciones,id',
        ]);

        $personal = auth()->user()->personal;
        $juego    = Juego::findOrFail($request->juego_id);
        $seccion  = Seccion::findOrFail($request->seccion_id);

        // Verificar que el docente pertenece a esta sección (o que sea Director/Admin/Secretario)
        $this->autorizarAccesoASeccion($seccion);

        if (! $personal) {
            abort(403, 'Tu usuario no tiene un legajo de personal asociado.');
        }

        $existe = $seccion->juegos()->where('juego_id', $juego->id)->exists();

        if ($existe) {
            $seccion->juegos()->detach($juego->id);
            $habilitado = false;
        } else {
            $seccion->juegos()->attach($juego->id, [
                'habilitado_por' => $personal->id,
                'habilitado_en'  => now(),
            ]);
            $habilitado = true;
        }

        return back()->with('success', $habilitado
            ? "Juego \"{$juego->nombre}\" habilitado."
            : "Juego \"{$juego->nombre}\" deshabilitado."
        );
    }
}