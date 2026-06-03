<?php

namespace Database\Seeders;

use App\Models\Role;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class AdminUserSeeder extends Seeder
{
    public function run(): void
    {
        $roleDirector = Role::where('nombre', 'DIRECTOR')->first();

        if (! $roleDirector) {
            $this->command->error('El rol DIRECTOR no existe. Ejecutá primero RoleSeeder.');
            return;
        }

        $admin = User::firstOrCreate(
            ['email' => 'director@escuela.edu.ar'],
            [
                'name'     => 'Director Institucional',
                'password' => Hash::make('CambiarEsta2026!'),  // ← cambiar en el primer login
                'role_id'  => $roleDirector->id,
                'activo'   => true,
            ]
        );

        $this->command->info("✔ Usuario director creado: {$admin->email}");
        $this->command->warn('  ⚠ Contraseña inicial: CambiarEsta2026! — cambiala inmediatamente.');
    }
}
