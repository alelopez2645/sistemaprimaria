<?php

namespace Database\Seeders;

use App\Models\User;
use App\Models\Role;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class UserSeeder extends Seeder
{
    public function run(): void
    {
        // Obtener el rol de Director
        $directorRole = Role::where('nombre', 'DIRECTOR')->first();
        $secretarioRole = Role::where('nombre', 'SECRETARIO')->first();

        // Usuario Director de prueba
        User::create([
            'name' => 'Director Test',
            'email' => 'director@primaria.local',
            'password' => Hash::make('password123'),
            'role_id' => $directorRole->id,
            'activo' => true,
        ]);

        // Usuario Secretario de prueba
        User::create([
            'name' => 'Secretario Test',
            'email' => 'secretario@primaria.local',
            'password' => Hash::make('password123'),
            'role_id' => $secretarioRole->id,
            'activo' => true,
        ]);
    }
}