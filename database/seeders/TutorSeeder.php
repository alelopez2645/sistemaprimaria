<?php

namespace Database\Seeders;

use App\Models\Tutor;
use App\Models\User;
use App\Models\Role;
use App\Models\Alumno;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class TutorSeeder extends Seeder
{
    public function run(): void
    {
        // Obtener el rol de tutor
        $rolTutor = Role::where('nombre', 'TUTOR')->first();

        if (!$rolTutor) {
            return;
        }

        // Crear tutores
        $tutoresData = [
            [
                'nombre' => 'María',
                'apellido' => 'García',
                'dni' => '32456789',
                'email' => 'tutor@primaria.local',
                'password' => 'password123',
                'genero' => 'femenino',
                'vinculo' => 'madre',
                'telefono' => '3886234567',
                'email_personal' => 'maria.garcia@email.com',
                'domicilio' => 'Calle Principal 456',
                'ocupacion' => 'Profesora',
            ],
            [
                'nombre' => 'Juan',
                'apellido' => 'Pérez',
                'dni' => '34567890',
                'email' => 'juan.perez@primaria.local',
                'password' => 'password123',
                'genero' => 'masculino',
                'vinculo' => 'padre',
                'telefono' => '3886345678',
                'email_personal' => 'juan.perez@email.com',
                'domicilio' => 'Avenida Principal 789',
                'ocupacion' => 'Ingeniero',
            ],
        ];

        foreach ($tutoresData as $tutorData) {
            $email = $tutorData['email'];
            $password = $tutorData['password'];
            unset($tutorData['email'], $tutorData['password']);

            // Crear usuario
            $user = User::create([
                'name' => $tutorData['nombre'] . ' ' . $tutorData['apellido'],
                'email' => $email,
                'password' => Hash::make($password),
                'role_id' => $rolTutor->id,
                'activo' => true,
            ]);

            // Crear tutor
            $tutor = Tutor::create(array_merge($tutorData, ['user_id' => $user->id]));

            // Asociar alumnos al tutor (los primeros alumnos creados)
            $alumnos = Alumno::where('activo', true)
                ->limit(2)
                ->get();

            foreach ($alumnos as $alumno) {
                $tutor->alumnos()->attach($alumno->id, ['es_responsable_principal' => true]);
            }
        }
    }
}