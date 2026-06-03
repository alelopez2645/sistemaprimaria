<?php

namespace Database\Seeders;

use App\Models\Role;
use App\Models\User;
use App\Models\CicloLectivo;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        $this->call([
            RoleSeeder::class,
            AdminUserSeeder::class,
            CicloLectivoSeeder::class,
        ]);
    }
}
