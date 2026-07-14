<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        $this->call([
            // ── Etapa 1: base del sistema ─────────────────────────────────────
            RoleSeeder::class,
            AdminUserSeeder::class,

            // ── Etapa 2: estructura educativa ─────────────────────────────────
            CicloLectivoSeeder::class,   // Crea el ciclo lectivo del año actual
            MateriaSeeder::class,         // 8 materias institucionales

            // Los siguientes seeders son opcionales en producción
            // (se usan para desarrollo y demo).
            // Descomentilos según necesidad:

            UserSeeder::class,          // Director y Secretario de prueba
            PersonalSeeder::class,      // 3 directores + 10 secretarios + 20 docentes (necesarios para SeccionSeeder)
            SeccionSeeder::class,       // 24 secciones (6 grados × 2 divisiones × 2 turnos)
            SeccionMateriaSeeder::class,// Asocia todas las materias a todas las secciones
            AlumnoSeeder::class,        // 5 alumnos con inscripciones
            TutorSeeder::class,         // 2 tutores vinculados a los alumnos

            JuegoSeeder::class,         // 16 juegos de matemática
        ]);
    }
}
