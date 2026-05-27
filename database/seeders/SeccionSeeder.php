<?php

namespace Database\Seeders;

use App\Models\Seccion;
use App\Models\CicloLectivo;
use App\Models\Personal;
use Illuminate\Database\Seeder;

class SeccionSeeder extends Seeder
{
    public function run(): void
    {
        $ciclo2025 = CicloLectivo::where('anio', 2025)->first();
        
        // Obtener un docente para asignar como titular
        $docente = Personal::where('tipo', 'docente')->first();

        if ($ciclo2025 && $docente) {
            $grados = [1, 2, 3, 4, 5, 6];
            $divisiones = ['A', 'B'];
            $turnos = ['mañana', 'tarde'];

            foreach ($grados as $grado) {
                foreach ($divisiones as $division) {
                    foreach ($turnos as $turno) {
                        Seccion::create([
                            'ciclo_lectivo_id' => $ciclo2025->id,
                            'grado' => $grado,
                            'division' => strtolower($division),
                            'turno' => $turno,
                            'docente_titular_id' => $docente->id,
                            'capacidad' => 30,
                        ]);
                    }
                }
            }
        }
    }
}