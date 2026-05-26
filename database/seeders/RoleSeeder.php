<?php

namespace Database\Seeders;

use App\Models\Role;
use Illuminate\Database\Seeder;

class RoleSeeder extends Seeder
{
    public function run(): void
    {
        $roles = [
            ['nombre' => 'DIRECTOR', 'descripcion' => 'Director/a de la institución'],
            ['nombre' => 'SECRETARIO', 'descripcion' => 'Secretario/a administrativo'],
            ['nombre' => 'DOCENTE', 'descripcion' => 'Personal docente'],
            ['nombre' => 'TUTOR', 'descripcion' => 'Padre, madre o tutor legal'],
            ['nombre' => 'ALUMNO', 'descripcion' => 'Estudiante'],
            ['nombre' => 'ADMIN_TI', 'descripcion' => 'Administrador de sistemas'],
        ];

        foreach ($roles as $role) {
            Role::create($role);
        }
    }
}