<?php

namespace Database\Factories;

use App\Models\LicenciaPersonal;
use App\Models\Personal;
use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;

class LicenciaPersonalFactory extends Factory
{
    protected $model = LicenciaPersonal::class;

    public function definition(): array
    {
        $inicio = fake()->dateTimeBetween('now', '+1 month');
        $fin    = fake()->dateTimeBetween($inicio, '+2 months');

        return [
            'personal_id'    => Personal::factory(),
            'tipo'           => fake()->randomElement(['con_goce', 'sin_goce', 'articulo_medico']),
            'fecha_inicio'   => $inicio->format('Y-m-d'),
            'fecha_fin'      => $fin->format('Y-m-d'),
            'motivo'         => fake()->sentence(),
            'adjunto_url'    => null,
            'adjunto_hash'   => null,
            'estado'         => 'solicitada',
            'solicitada_por' => User::factory(),
            'aprobada_por'   => null,
            'motivo_rechazo' => null,
        ];
    }
}
