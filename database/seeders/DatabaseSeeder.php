<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        // Ejecutar seeders en orden
        $this->call([
            RoleSeeder::class,
            UserSeeder::class,
            CicloLectivoSeeder::class,
            SeccionSeeder::class,
            AlumnoSeeder::class,           // ← Agregar alumnos primero
            TutorSeeder::class,            // ← Tutores después (para asociar a alumnos)
            MateriaSeeder::class,
            SeccionMateriaSeeder::class,
            CalificacionSeeder::class,
        ]);
    }
}