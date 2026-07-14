<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/**
 * Motivo de la baja de un agente (Licencia / Renuncia / Jubilación / Otros),
 * capturado desde el modal de "Baja" en el listado de Personal.
 *
 * No se agrega índice único sobre `cupof`: dos agentes pueden compartir el
 * mismo número de CUPOF si uno de ellos ya no está activo (la validación de
 * unicidad "condicional" se resuelve en los FormRequest, no a nivel de base
 * de datos, porque depende de `situacion_revista` + `fecha_baja`).
 */
return new class extends Migration
{
    public function up(): void
    {
        Schema::table('personal', function (Blueprint $table) {
            $table->enum('motivo_baja', ['licencia', 'renuncia', 'jubilacion', 'otros'])
                ->nullable()
                ->after('fecha_baja');
        });
    }

    public function down(): void
    {
        Schema::table('personal', function (Blueprint $table) {
            $table->dropColumn('motivo_baja');
        });
    }
};
