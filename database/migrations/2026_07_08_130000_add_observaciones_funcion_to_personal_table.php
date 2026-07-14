<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

/**
 * Ampliación del listado de Personal (pedido de Ale — segunda vuelta):
 *
 *  - `observaciones`: texto libre, para docentes y no docentes.
 *  - `funcion`: solo para no docentes (Administrativo / Servicios Generales / Otros).
 *  - `condicion_laboral`: se amplía el enum para que además de
 *    titular/reemplazante/provisional (docentes) acepte también
 *    contratado/otros (no docentes).
 */
return new class extends Migration
{
    public function up(): void
    {
        Schema::table('personal', function (Blueprint $table) {
            $table->text('observaciones')->nullable()->after('datos_medicos');
            $table->enum('funcion', ['administrativo', 'servicios_generales', 'otros'])
                ->nullable()
                ->after('cargo');
        });

        // Se amplía el enum en 2 pasos (igual que se hizo en ciclos_lectivos)
        // para no perder datos existentes mientras se migra.
        DB::statement("ALTER TABLE personal MODIFY condicion_laboral ENUM('titular', 'reemplazante', 'provisional', 'contratado', 'otros') NULL");
    }

    public function down(): void
    {
        Schema::table('personal', function (Blueprint $table) {
            $table->dropColumn(['observaciones', 'funcion']);
        });

        DB::table('personal')
            ->whereIn('condicion_laboral', ['contratado', 'otros'])
            ->update(['condicion_laboral' => null]);

        DB::statement("ALTER TABLE personal MODIFY condicion_laboral ENUM('titular', 'reemplazante', 'provisional') NULL");
    }
};
