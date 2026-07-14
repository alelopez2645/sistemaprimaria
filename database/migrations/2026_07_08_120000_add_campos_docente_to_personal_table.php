<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/**
 * Etapa 1 — ampliación de datos del personal (listado / exportaciones).
 *
 * Se agregan:
 *  - cupof: número de CUPOF, exclusivo de docentes.
 *  - fecha_baja: fecha en que el agente deja de prestar servicio.
 *  - condicion_laboral: Titular / Reemplazante / Provisional.
 *
 * NOTA: no se reutiliza la columna `situacion_revista` porque ya está en uso
 * en todo el sistema (asistencia, horarios, licencias, reportes) con el
 * significado "activo / licencia / jubilado". Mezclar ambos conceptos ahí
 * hubiera roto esas pantallas. `condicion_laboral` es un campo nuevo e
 * independiente que representa la situación de revista (Titular /
 * Reemplazante / Provisional) que pidió Ale.
 */
return new class extends Migration
{
    public function up(): void
    {
        Schema::table('personal', function (Blueprint $table) {
            $table->string('cupof')->nullable()->after('titulo');
            $table->date('fecha_baja')->nullable()->after('fecha_ingreso');
            $table->enum('condicion_laboral', ['titular', 'reemplazante', 'provisional'])
                ->nullable()
                ->after('situacion_revista');
        });
    }

    public function down(): void
    {
        Schema::table('personal', function (Blueprint $table) {
            $table->dropColumn(['cupof', 'fecha_baja', 'condicion_laboral']);
        });
    }
};
