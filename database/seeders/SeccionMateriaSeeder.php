<?php

namespace Database\Seeders;

use App\Models\Seccion;
use App\Models\Materia;
use App\Models\Personal;
use Illuminate\Database\Seeder;

class SeccionMateriaSeeder extends Seeder
{
    public function run(): void
    {
        $secciones = Seccion::all();
        $materias = Materia::all();
        $docentes = Personal::where('tipo', 'docente')->get();

        if ($secciones->isEmpty() || $materias->isEmpty() || $docentes->isEmpty()) {
            return;
        }

        foreach ($secciones as $seccion) {
            foreach ($materias as $materia) {
                // Asignar un docente aleatorio de la lista
                $docente = $docentes->random();

                $seccion->materias()->attach($materia->id, [
                    'docente_id' => $docente->id,
                ]);
            }
        }
    }
}