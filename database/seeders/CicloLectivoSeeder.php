<?php

namespace Database\Seeders;

use App\Models\CicloLectivo;
use Illuminate\Database\Seeder;

class CicloLectivoSeeder extends Seeder
{
    public function run(): void
    {
        $anioActual = now()->year;

        CicloLectivo::firstOrCreate(
            ['anio' => $anioActual],
            [
                'fecha_inicio'  => "{$anioActual}-03-01",
                'fecha_fin'     => "{$anioActual}-12-20",
                'estado'        => 'activo',
                'observaciones' => "Ciclo lectivo {$anioActual} — creado por seeder inicial.",
            ]
        );

        $this->command->info("✔ Ciclo lectivo {$anioActual} creado y activo.");
    }
}
