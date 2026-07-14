<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/**
 * Agrega las columnas de autenticación a la tabla tutores
 * para que el modelo Tutor pueda usarse como guard 'tutor'
 * en el portal de familias.
 */
return new class extends Migration
{
    public function up(): void
    {
        Schema::table('tutores', function (Blueprint $table) {
            // Solo agregar si no existen (por si se corrió parcialmente)
            if (! Schema::hasColumn('tutores', 'email')) {
                $table->string('email')->nullable()->unique()->after('telefono')
                    ->comment('Email para acceso al portal de familias');
            }

            if (! Schema::hasColumn('tutores', 'password')) {
                $table->string('password')->nullable()->after('email')
                    ->comment('Password hash para el portal de familias');
            }

            if (! Schema::hasColumn('tutores', 'remember_token')) {
                $table->rememberToken()->after('password');
            }

            if (! Schema::hasColumn('tutores', 'activo')) {
                $table->boolean('activo')->default(true)->after('remember_token');
            }
        });
    }

    public function down(): void
    {
        Schema::table('tutores', function (Blueprint $table) {
            $table->dropColumn(array_filter([
                Schema::hasColumn('tutores', 'email')          ? 'email'          : null,
                Schema::hasColumn('tutores', 'password')       ? 'password'       : null,
                Schema::hasColumn('tutores', 'remember_token') ? 'remember_token' : null,
            ]));
        });
    }
};
