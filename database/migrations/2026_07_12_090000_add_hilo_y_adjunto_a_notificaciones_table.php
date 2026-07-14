<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/**
 * Amplía Notificaciones para soportar:
 *  - Respuestas (hilo): `notificacion_padre_id` apunta a la notificación
 *    que se está respondiendo.
 *  - Documentación adjunta (opcional), guardada en el disco privado.
 */
return new class extends Migration
{
    public function up(): void
    {
        Schema::table('notificaciones', function (Blueprint $table) {
            $table->foreignId('notificacion_padre_id')
                ->nullable()
                ->after('receptor_id')
                ->constrained('notificaciones')
                ->onDelete('cascade');

            $table->string('archivo_ruta')->nullable()->after('registro_origen_id');
            $table->string('archivo_nombre')->nullable()->after('archivo_ruta');
            $table->string('archivo_mime')->nullable()->after('archivo_nombre');
            $table->unsignedBigInteger('archivo_tamano')->nullable()->after('archivo_mime');
        });
    }

    public function down(): void
    {
        Schema::table('notificaciones', function (Blueprint $table) {
            $table->dropConstrainedForeignId('notificacion_padre_id');
            $table->dropColumn(['archivo_ruta', 'archivo_nombre', 'archivo_mime', 'archivo_tamano']);
        });
    }
};
