<?php

namespace Database\Seeders;

use App\Models\Inscripcion;
use App\Models\Materia;
use App\Services\CalificacionDefinitivaService;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

/**
 * Genera calificaciones de demostración para todos los alumnos con
 * inscripción activa, cubriendo los 7 períodos editables del ciclo:
 *   bim1, bim2, bim3 → Bimestres (notas entre 6 y 10)
 *   final            → Nota Final (3 variantes: aprobado, desaprobado→if1, desaprobado→if2)
 *   if1              → 1ra Instancia de Acompañamiento (algunos aprueban, otros no)
 *   if2              → 2da Instancia de Acompañamiento (para los que no pasaron if1)
 *
 * La Calificación Definitiva la calcula CalificacionDefinitivaService,
 * igual que hace la app real, por lo que también se prueba la lógica.
 *
 * Distribución de la Nota Final (por alumno_id % 10):
 *   0-6: aprobado (≥ 6) → Definitiva = Nota Final
 *   7-8: desaprobado, aprueba en if1 → Definitiva = if1
 *     9: desaprobado, desaprueba if1, llega a if2 → Definitiva = if2
 *
 * Corrección de esquema: detecta si la columna legacy `trimestre`
 * todavía existe y la completa para evitar errores de unique index.
 */
class CalificacionSeeder extends Seeder
{
    public function __construct(
        private readonly CalificacionDefinitivaService $definitivaService,
    ) {}

    public function run(): void
    {
        if (DB::table('calificaciones')->count() > 0) {
            $this->command->warn('⚠ CalificacionSeeder: ya hay calificaciones. Se omite.');
            return;
        }

        $materias = Materia::all();
        if ($materias->isEmpty()) {
            $this->command->error('No hay materias. Ejecutá primero MateriaSeeder.');
            return;
        }

        $inscripciones = Inscripcion::where('estado', 'activa')->with('seccion')->get();
        if ($inscripciones->isEmpty()) {
            $this->command->error('No hay inscripciones activas.');
            return;
        }

        $docentesPorSM = DB::table('seccion_materia')
            ->get()->keyBy(fn($r) => "{$r->seccion_id}-{$r->materia_id}");

        // Compatibilidad con tabla que tenga columna `trimestre` legacy
        $tieneTrimestreViejo = Schema::hasColumn('calificaciones', 'trimestre');
        if ($tieneTrimestreViejo) {
            $this->command->warn('⚠ Columna legacy "trimestre" detectada — se completará también.');
        }

        $ahora   = now();
        $total   = 0;
        $definitivas = 0;

        foreach ($inscripciones as $insc) {
            $seccion = $insc->seccion;
            if (! $seccion) continue;

            $alumnoMod = $insc->alumno_id % 10;   // 0-6 aprueba, 7-8 aprueba en if1, 9 llega a if2

            foreach ($materias as $materia) {
                $key       = "{$seccion->id}-{$materia->id}";
                $docenteId = $docentesPorSM[$key]->docente_id ?? $seccion->docente_titular_id;

                $base = [
                    'alumno_id'               => $insc->alumno_id,
                    'materia_id'              => $materia->id,
                    'seccion_id'              => $seccion->id,
                    'escala'                  => 'numerica',
                    'calificacion_conceptual' => null,
                    'observaciones'           => null,
                    'registrada_por'          => $docenteId,
                    'fecha_registro'          => $ahora,
                    'created_at'              => $ahora,
                    'updated_at'              => $ahora,
                ];

                // ── Bimestres (todos aprueban, notas 6-10) ─────────────────
                foreach (['bim1', 'bim2', 'bim3'] as $idx => $periodo) {
                    $nota = round(rand(60, 100) / 10, 1);
                    $fila = $base + ['periodo' => $periodo, 'calificacion' => $nota];
                    if ($tieneTrimestreViejo) $fila['trimestre'] = $idx + 1;
                    DB::table('calificaciones')->insert($fila);
                    $total++;
                }

                // ── Nota Final ────────────────────────────────────────────
                $notaFinal = $alumnoMod <= 6
                    ? round(rand(60, 100) / 10, 1)   // aprobado: 6-10
                    : round(rand(10, 55) / 10, 1);    // desaprobado: 1-5.5

                $filaFinal = $base + ['periodo' => 'final', 'calificacion' => $notaFinal];
                if ($tieneTrimestreViejo) $filaFinal['trimestre'] = 4;
                DB::table('calificaciones')->insert($filaFinal);
                $total++;

                // ── Instancias de acompañamiento (solo si reprobó la Final) ─
                if ($alumnoMod >= 7) {
                    // 1ra Instancia
                    $notaIf1 = $alumnoMod === 7
                        ? round(rand(60, 100) / 10, 1)   // aprueba
                        : round(rand(10, 55) / 10, 1);   // reprueba

                    $filaIf1 = $base + ['periodo' => 'if1', 'calificacion' => $notaIf1];
                    if ($tieneTrimestreViejo) $filaIf1['trimestre'] = 5;
                    DB::table('calificaciones')->insert($filaIf1);
                    $total++;

                    // 2da Instancia (solo si reprobó if1)
                    if ($alumnoMod === 9) {
                        // El resultado de if2 define la definitiva — simulamos
                        // que la mitad aprueba y la mitad no
                        $notaIf2 = $materia->id % 2 === 0
                            ? round(rand(60, 100) / 10, 1)
                            : round(rand(10, 55) / 10, 1);

                        $filaIf2 = $base + ['periodo' => 'if2', 'calificacion' => $notaIf2];
                        if ($tieneTrimestreViejo) $filaIf2['trimestre'] = 6;
                        DB::table('calificaciones')->insert($filaIf2);
                        $total++;
                    }
                }

                // ── Calificación Definitiva (service igual que en producción) ─
                $this->definitivaService->recalcular(
                    $insc->alumno_id,
                    $materia->id,
                    $seccion->id,
                );
                $definitivas++;
            }
        }

        $this->command->info("✔ CalificacionSeeder: {$total} calificaciones creadas en todos los períodos.");
        $this->command->info("  + {$definitivas} Calificaciones Definitivas calculadas automáticamente.");
    }
}
