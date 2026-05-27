<?php

namespace Database\Seeders;

use App\Models\Alumno;
use App\Models\User;
use App\Models\Role;
use App\Models\Seccion;
use App\Models\Inscripcion;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class AlumnoSeeder extends Seeder
{
    public function run(): void
    {
        $rolAlumno = Role::where('nombre', 'ALUMNO')->first();

        if (!$rolAlumno) {
            return;
        }

        $alumnosData = [
            ['nombre' => 'Lucas', 'apellido' => 'García López', 'dni' => '45123456', 'fecha_nacimiento' => '2015-03-15'],
            ['nombre' => 'Sofía', 'apellido' => 'Martínez Ruiz', 'dni' => '45234567', 'fecha_nacimiento' => '2015-07-22'],
            ['nombre' => 'Mateo', 'apellido' => 'Rodríguez Pérez', 'dni' => '45345678', 'fecha_nacimiento' => '2014-11-08'],
            ['nombre' => 'Emma', 'apellido' => 'López García', 'dni' => '45456789', 'fecha_nacimiento' => '2015-05-30'],
            ['nombre' => 'Santiago', 'apellido' => 'González Fernández', 'dni' => '45567890', 'fecha_nacimiento' => '2014-09-12'],
        ];

        $seccion = Seccion::first();

        foreach ($alumnosData as $idx => $alumnoData) {
            // Crear usuario
            $user = User::create([
                'name' => $alumnoData['nombre'] . ' ' . $alumnoData['apellido'],
                'email' => strtolower($alumnoData['nombre']) . '.' . strtolower($alumnoData['apellido']) . '@alumno.local',
                'password' => Hash::make('password123'),
                'role_id' => $rolAlumno->id,
                'activo' => true,
            ]);

            // Crear alumno
            $alumno = Alumno::create([
                'user_id' => $user->id,
                'legajo' => 'ALU' . str_pad($idx + 1, 6, '0', STR_PAD_LEFT),
                'nombre' => $alumnoData['nombre'],
                'apellido' => $alumnoData['apellido'],
                'dni' => $alumnoData['dni'],
                'fecha_nacimiento' => $alumnoData['fecha_nacimiento'],
                'genero' => $idx % 2 == 0 ? 'masculino' : 'femenino',
                'domicilio' => 'Calle ' . $alumnoData['apellido'] . ' ' . (100 + $idx * 100),
                'activo' => true,
            ]);

            // Inscribir en una sección si existe
            if ($seccion) {
                Inscripcion::create([
                    'alumno_id' => $alumno->id,
                    'seccion_id' => $seccion->id,
                    'fecha_inscripcion' => now(),
                    'estado' => 'activa',
                ]);
            }
        }
    }
}