<?php

namespace App\Http\Controllers;

use App\Http\Controllers\Concerns\AutorizaGamificacion;
use App\Models\Alumno;
use App\Models\Logro;
use App\Models\ProgresoJuego;
use App\Models\RecordPersonal;
use Illuminate\Http\Request;
use Inertia\Inertia;

class ProgresoJuegoController extends Controller
{
    use AutorizaGamificacion;

    /** Guardar resultado de una partida y evaluar logros. */
    public function store(Request $request)
    {
        $data = $request->validate([
            'alumno_id'            => 'required|exists:alumnos,id',
            'juego_id'             => 'required|exists:juegos,id',
            'puntaje'              => 'required|integer|min:0',
            'tiempo_segundos'      => 'nullable|integer|min:0',
            'respuestas_correctas' => 'required|integer|min:0|lte:respuestas_totales',
            'respuestas_totales'   => 'required|integer|min:1',
        ]);

        $alumno = Alumno::findOrFail($data['alumno_id']);
        $this->autorizarAccesoAAlumno($alumno);

        $progreso = ProgresoJuego::create(array_merge($data, ['fecha' => now()]));

        // ── Actualizar récord personal de puntaje ─────────────────────────────
        $record = RecordPersonal::firstOrCreate(
            ['alumno_id' => $data['alumno_id'], 'juego_id' => $data['juego_id'], 'tipo_record' => 'puntaje'],
            ['valor' => 0]
        );
        if ($data['puntaje'] > $record->valor) {
            $record->update(['valor' => $data['puntaje']]);
        }

        // ── Actualizar récord de tiempo (si aplica) ───────────────────────────
        if (! empty($data['tiempo_segundos']) && $data['respuestas_correctas'] >= $data['respuestas_totales']) {
            $recordTiempo = RecordPersonal::firstOrCreate(
                ['alumno_id' => $data['alumno_id'], 'juego_id' => $data['juego_id'], 'tipo_record' => 'tiempo'],
                ['valor' => 9999]
            );
            if ($data['tiempo_segundos'] < $recordTiempo->valor) {
                $recordTiempo->update(['valor' => $data['tiempo_segundos']]);
            }
        }

        // ── Verificar logros desbloqueables ───────────────────────────────────
        $logrosDesbloqueados = $this->verificarLogros(
            $data['alumno_id'],
            $data['juego_id'],
            $data['puntaje']
        );

        return response()->json([
            'ok'                   => true,
            'progreso_id'          => $progreso->id,
            'logros_desbloqueados' => $logrosDesbloqueados,
        ]);
    }

    /** Reporte de progreso de un alumno. */
    public function reporte(Alumno $alumno)
    {
        $this->autorizarAccesoAAlumno($alumno);

        $progresos = ProgresoJuego::with('juego')
            ->where('alumno_id', $alumno->id)
            ->orderByDesc('fecha')
            ->get()
            ->groupBy('juego_id');

        $logros = $alumno->logros()->withPivot('fecha_obtencion')->get();

        return Inertia::render('Juegos/ReporteAlumno', [
            'alumno'   => $alumno,
            'progresos' => $progresos,
            'logros'   => $logros,
        ]);
    }

    // ── Lógica de logros ──────────────────────────────────────────────────────

    /**
     * Verifica y desbloquea logros según los criterios extendidos.
     *
     * Tipos de criterio soportados:
     *  - primera_partida           → se desbloquea la primera vez que juega cualquier juego
     *  - partidas_totales          → cuando acumula N partidas totales
     *  - puntaje_minimo            → si puntaje >= X en cualquier juego
     *  - juego_puntaje             → si puntaje >= X en el juego específico (juego_id)
     *
     * @return array Nombres de logros desbloqueados en esta partida
     */
    private function verificarLogros(int $alumnoId, int $juegoId, int $puntaje): array
    {
        $alumno     = Alumno::find($alumnoId);
        $logrosAll  = Logro::all();
        $yaDesbloqueados = $alumno->logros()->pluck('logros.id')->toArray();
        $desbloqueadosAhora = [];

        // Conteo total de partidas del alumno (incluye la que se acaba de guardar)
        $totalPartidas = ProgresoJuego::where('alumno_id', $alumnoId)->count();

        foreach ($logrosAll as $logro) {
            // Saltar si ya lo tiene
            if (in_array($logro->id, $yaDesbloqueados)) continue;

            $criterio = $logro->criterio;
            $tipo     = $criterio['tipo'] ?? 'puntaje_minimo'; // retrocompatibilidad

            $cumple = match ($tipo) {

                // Primera vez que juega CUALQUIER juego
                'primera_partida' => $totalPartidas === 1,

                // Acumuló N partidas en total
                'partidas_totales' => isset($criterio['total'])
                    && $totalPartidas >= (int) $criterio['total'],

                // Puntaje mínimo en cualquier juego
                'puntaje_minimo' => isset($criterio['puntaje_minimo'])
                    && $puntaje >= (int) $criterio['puntaje_minimo'],

                // Puntaje mínimo en UN juego específico
                'juego_puntaje' => isset($criterio['juego_id'], $criterio['puntaje_minimo'])
                    && (int) $criterio['juego_id'] === $juegoId
                    && $puntaje >= (int) $criterio['puntaje_minimo'],

                // Retrocompatibilidad: formato antiguo sin campo 'tipo'
                default => (
                    (! isset($criterio['juego_id']) || (int) $criterio['juego_id'] === $juegoId)
                    && (! isset($criterio['puntaje_minimo']) || $puntaje >= (int) $criterio['puntaje_minimo'])
                ),
            };

            if ($cumple) {
                $alumno->logros()->attach($logro->id, ['fecha_obtencion' => now()]);
                $desbloqueadosAhora[] = $logro->nombre;
            }
        }

        return $desbloqueadosAhora;
    }
}
