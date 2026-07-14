<?php

namespace Database\Factories;

use App\Models\Role;
use App\Models\Tutor;
use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;

/**
 * Factory para crear un Tutor con su User asociado.
 *
 * El tutor se autentica como User (role = 'TUTOR').
 * $tutor->usuario() devuelve el User.
 * $user->tutor devuelve el Tutor.
 *
 * Uso en tests:
 *   $tutor = Tutor::factory()->create();
 *   // Para autenticar: actingAs($tutor->usuario) o actingAs($userConRolTutor)
 */
class TutorFactory extends Factory
{
    protected $model = Tutor::class;

    public function definition(): array
    {
        // Crear el User con rol TUTOR automáticamente
        $rolTutor = Role::firstOrCreate(
            ['nombre' => 'TUTOR'],
            ['descripcion' => 'Tutor/padre/madre de alumno', 'nivel_acceso' => 1]
        );

        $user = User::factory()->create([
            'role_id' => $rolTutor->id,
            'activo'  => true,
        ]);

        return [
            'user_id'        => $user->id,
            'nombre'         => fake()->firstName(),
            'apellido'       => fake()->lastName(),
            'dni'            => fake()->unique()->numerify('########'),
            'genero'         => fake()->randomElement(['masculino', 'femenino']),
            'vinculo'        => fake()->randomElement(['madre', 'padre', 'tutor_legal']),
            'telefono'       => fake()->phoneNumber(),
            'email_personal' => fake()->unique()->safeEmail(),
            'domicilio'      => fake()->address(),
            'ocupacion'      => fake()->jobTitle(),
            'activo'         => true,
        ];
    }
}
