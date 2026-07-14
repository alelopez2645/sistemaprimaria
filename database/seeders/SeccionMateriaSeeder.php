<?php

namespace Database\Seeders;

use App\Models\Materia;
use App\Models\Personal;
use App\Models\Seccion;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;

/**
 * Asocia cada materia a cada sección, asignando un docente.
 *
 * CORRECCIÓN: el seeder original usaba `attach()` sin verificar si el
 * par (seccion_id, materia_id) ya existía, lo cual rompe con la unique
 * constraint si se corre más de una vez. Esta versión usa
 * `updateOrInsert`, por lo que es segura de re-ejecutar.
 *
 * El docente asignado a cada materia es, preferentemente, el docente
 * titular de la sección (para que el aula tenga un solo profesor visible
 * en la mayoría de las materias, como es habitual en primaria), salvo
 * para Educación Física, Inglés, Educación Artística e Informática,
 * donde se asigna un docente "especial" rotativo distinto del titular.
 */
class SeccionMateriaSeeder extends Seeder
{
    private const MATERIAS_ESPECIALES = [
        'Educación Física',
        'Educación Artística',
        'Inglés',
        'Informática',
    ];

    public function run(): void
    {
        $secciones = Seccion::all();
        $materias  = Materia::all();
        $docentes  = Personal::where('tipo', 'docente')->orderBy('id')->get();

        if ($secciones->isEmpty() || $materias->isEmpty() || $docentes->isEmpty()) {
            $this->command->error('Faltan secciones, materias o docentes. Verificá los seeders anteriores.');
            return;
        }

        $ahora = now();
        $idxEspecial = 0;
        $total = 0;

        foreach ($secciones as $seccion) {
            foreach ($materias as $materia) {
                if (in_array($materia->nombre, self::MATERIAS_ESPECIALES, true)) {
                    // Docente "especial" rotativo (distinto del titular cuando es posible)
                    $docente = $docentes[$idxEspecial % $docentes->count()];
                    $idxEspecial++;
                } else {
                    // Materia "de aula": preferimos el docente titular de la sección
                    $docente = $docentes->firstWhere('id', $seccion->docente_titular_id)
                        ?? $docentes->first();
                }

                DB::table('seccion_materia')->updateOrInsert(
                    [
                        'seccion_id' => $seccion->id,
                        'materia_id' => $materia->id,
                    ],
                    [
                        'docente_id' => $docente->id,
                        'created_at' => $ahora,
                        'updated_at' => $ahora,
                    ]
                );

                $total++;
            }
        }

        $this->command->info("✔ SeccionMateriaSeeder: {$total} asignaciones sección-materia verificadas/creadas.");
    }
}
