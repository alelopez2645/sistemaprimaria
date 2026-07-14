<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

/**
 * CORRECCIÓN: la migración original creó el enum `estado` como
 * ['planeado', 'activo', 'cerrado'], pero el modelo, el controller
 * (CicloLectivoController@store usa 'preparacion' cuando ya hay un
 * ciclo activo) y el frontend (CicloLectivo/Index.jsx) usan 'preparacion'.
 * Esto rompía la creación de un segundo ciclo lectivo con:
 * "SQLSTATE[01000]: Data truncated for column 'estado'".
 *
 * Se hace en 3 pasos para no perder datos si ya existiera algún
 * registro con estado = 'planeado'.
 */
return new class extends Migration
{
    public function up(): void
    {
        // 1. Ampliar el enum para aceptar ambos valores a la vez
        DB::statement("ALTER TABLE ciclos_lectivos MODIFY estado ENUM('planeado', 'preparacion', 'activo', 'cerrado') NOT NULL DEFAULT 'preparacion'");

        // 2. Migrar filas existentes que hayan quedado en 'planeado'
        DB::table('ciclos_lectivos')->where('estado', 'planeado')->update(['estado' => 'preparacion']);

        // 3. Achicar el enum al set final, ya usado en el resto de la app
        DB::statement("ALTER TABLE ciclos_lectivos MODIFY estado ENUM('preparacion', 'activo', 'cerrado') NOT NULL DEFAULT 'preparacion'");
    }

    public function down(): void
    {
        DB::statement("ALTER TABLE ciclos_lectivos MODIFY estado ENUM('planeado', 'preparacion', 'activo', 'cerrado') NOT NULL DEFAULT 'planeado'");
        DB::table('ciclos_lectivos')->where('estado', 'preparacion')->update(['estado' => 'planeado']);
        DB::statement("ALTER TABLE ciclos_lectivos MODIFY estado ENUM('planeado', 'activo', 'cerrado') NOT NULL DEFAULT 'planeado'");
    }
};