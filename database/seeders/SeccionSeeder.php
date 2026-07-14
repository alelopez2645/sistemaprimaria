<?php

namespace Database\Seeders;

use App\Models\CicloLectivo;
use App\Models\Personal;
use App\Models\Seccion;
use Illuminate\Database\Seeder;

/**
 * Crea 28 secciones para el ciclo lectivo activo:
 *   7 grados (1° a 7°) x 2 divisiones (A, B) x 2 turnos (mañana, tarde)
 *
 * Cada sección recibe un docente titular asignado de forma rotativa
 * entre los 20 docentes creados por PersonalSeeder.
 *
 * Idempotente: usa firstOrCreate respetando la unique
 * (ciclo_lectivo_id, grado, division, turno).
 */
class SeccionSeeder extends Seeder
{
    public function run(): void
    {
        $ciclo = CicloLectivo::where('estado', 'activo')->first()
            ?? CicloLectivo::orderByDesc('anio')->first();

        if (! $ciclo) {
            $this->command->error('No hay ningún ciclo lectivo. Ejecutá primero CicloLectivoSeeder.');
            return;
        }

        $docentes = Personal::where('tipo', 'docente')->orderBy('id')->get();

        if ($docentes->isEmpty()) {
            $this->command->error('No hay docentes. Ejecutá primero PersonalSeeder.');
            return;
        }

        $grados     = range(1, 7);
        $divisiones = ['a', 'b'];
        $turnos     = ['mañana', 'tarde'];

        $idx = 0;
        $creadas = 0;

        foreach ($grados as $grado) {
            foreach ($divisiones as $division) {
                foreach ($turnos as $turno) {
                    $docente = $docentes[$idx % $docentes->count()];
                    $idx++;

                    [, $created] = [
                        Seccion::firstOrCreate(
                            [
                                'ciclo_lectivo_id' => $ciclo->id,
                                'grado'            => $grado,
                                'division'         => $division,
                                'turno'            => $turno,
                            ],
                            [
                                'docente_titular_id' => $docente->id,
                                'capacidad'          => 30,
                            ]
                        ),
                        true,
                    ];

                    $creadas++;
                }
            }
        }

        $this->command->info("✔ SeccionSeeder: {$creadas} secciones verificadas/creadas para el ciclo {$ciclo->anio} (7 grados x 2 divisiones x 2 turnos).");
    }
}
