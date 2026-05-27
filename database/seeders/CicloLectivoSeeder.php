<?php

namespace Database\Seeders;

use App\Models\CicloLectivo;
use Illuminate\Database\Seeder;

class CicloLectivoSeeder extends Seeder
{
    public function run(): void
    {
        $ciclos = [
            [
                'anio' => 2025,
                'fecha_inicio' => '2025-03-03',
                'fecha_fin' => '2025-12-19',
                'estado' => 'activo',
                'observaciones' => 'Ciclo lectivo actual',
            ],
            [
                'anio' => 2026,
                'fecha_inicio' => '2026-03-02',
                'fecha_fin' => '2026-12-18',
                'estado' => 'planeado',
                'observaciones' => 'Próximo ciclo lectivo',
            ],
        ];

        foreach ($ciclos as $ciclo) {
            CicloLectivo::create($ciclo);
        }
    }
}