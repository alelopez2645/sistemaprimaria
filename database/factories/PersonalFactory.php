<?php

namespace Database\Factories;

use App\Models\Personal;
use App\Models\Role;
use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;

class PersonalFactory extends Factory
{
    protected $model = Personal::class;

    public function definition(): array
    {
        static $contador = 0;
        $contador++;

        // Buscar o crear un rol docente para el usuario asociado
        $role = Role::firstOrCreate(['nombre' => 'DOCENTE']);
        $user = User::factory()->create(['role_id' => $role->id, 'activo' => true]);

        return [
            'user_id'           => $user->id,
            'legajo'            => 'LEG' . str_pad($contador, 6, '0', STR_PAD_LEFT),
            'nombre'            => fake()->firstName(),
            'apellido'          => fake()->lastName(),
            'dni'               => fake()->unique()->numerify('########'),
            'tipo'              => 'docente',
            'cargo'             => null,
            'titulo'            => 'Profesor/a',
            'cupof'             => fake()->unique()->numerify('CUPOF-#####'),
            'funcion'           => null,
            'fecha_ingreso'     => fake()->dateTimeBetween('-10 years', '-1 year')->format('Y-m-d'),
            'fecha_baja'        => null,
            'situacion_revista' => 'activo',
            'condicion_laboral' => fake()->randomElement(['titular', 'reemplazante', 'provisional']),
            'domicilio'         => fake()->address(),
            'telefono'          => fake()->phoneNumber(),
            'email_personal'    => fake()->unique()->safeEmail(),
            'datos_medicos'     => null,
            'observaciones'     => null,
        ];
    }
}
