<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;

class RoleSeeder extends Seeder
{
    public function run(): void
    {
        $roles = [
            [
                'nombre'      => 'DIRECTOR',
                'descripcion' => 'Máximo nivel de acceso. Reportes globales, gestión de usuarios, parámetros institucionales, backup manual, auditoría completa.',
            ],
            [
                'nombre'      => 'SECRETARIO',
                'descripcion' => 'Legajos de personal y alumnos, asistencias, calificaciones, gestión documental completa, reportes. No gestiona infraestructura.',
            ],
            [
                'nombre'      => 'DOCENTE',
                'descripcion' => 'Asistencia de su grado, calificaciones, comunicados a familias, mensajería con tutores, notas internas.',
            ],
            [
                'nombre'      => 'TUTOR',
                'descripcion' => 'Consulta de asistencias y calificaciones de sus hijos. Canal de mensajería con docente. Sin edición.',
            ],
            [
                'nombre'      => 'ALUMNO',
                'descripcion' => 'Acceso exclusivo a la zona de juegos didácticos y visualización de su propio progreso académico.',
            ],
            [
                'nombre'      => 'ADMIN_TI',
                'descripcion' => 'Gestión de infraestructura, backups, restauraciones, monitoreo de seguridad y consulta de logs del sistema.',
            ],
        ];

        foreach ($roles as $rol) {
            // updateOrInsert trabaja a nivel SQL: no depende del modelo ni de
            // firstOrCreate, así que es seguro incluso si el registro fue
            // insertado previamente con un insert() directo en otro seeder.
            DB::table('roles')->updateOrInsert(
                ['nombre' => $rol['nombre']],
                array_merge($rol, [
                    'updated_at' => now(),
                    'created_at' => now(),
                ])
            );
        }

        $this->command->info('✔ Roles sincronizados: ' . implode(', ', array_column($roles, 'nombre')));
    }
}