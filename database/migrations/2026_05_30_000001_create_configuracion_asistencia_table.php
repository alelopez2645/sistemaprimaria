<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    public function up(): void
    {
        // Si la tabla ya existe (entorno con datos previos) solo nos aseguramos
        // de que tenga al menos una fila de configuración y salimos.
        if (Schema::hasTable('configuracion_asistencia')) {
            if (DB::table('configuracion_asistencia')->count() === 0) {
                DB::table('configuracion_asistencia')->insert([
                    'umbral_porcentaje'        => 10,
                    'umbral_critico'           => 20,
                    'dias_gracia_notificacion' => 1,
                    'created_at'               => now(),
                    'updated_at'               => now(),
                ]);
            }
            return;
        }

        Schema::create('configuracion_asistencia', function (Blueprint $table) {
            $table->id();

            // Umbral de alerta: al superar este % se emite una alerta (naranja)
            $table->unsignedTinyInteger('umbral_porcentaje')->default(10)
                ->comment('% de inasistencias que activa la alerta inicial');

            // Umbral crítico: al superar este % la alerta es urgente (rojo)
            $table->unsignedTinyInteger('umbral_critico')->default(20)
                ->comment('% de inasistencias que activa la alerta urgente');

            // Días de tolerancia antes de notificar al tutor por ausencia diaria
            $table->unsignedTinyInteger('dias_gracia_notificacion')->default(1)
                ->comment('Días consecutivos de ausencia antes de notificar al tutor');

            $table->timestamps();
        });

        // Insertar la fila de configuración inicial directamente en la migración
        // para que el sistema funcione desde el primer deploy sin necesidad de seeder.
        DB::table('configuracion_asistencia')->insert([
            'umbral_porcentaje'          => 10,
            'umbral_critico'             => 20,
            'dias_gracia_notificacion'   => 1,
            'created_at'                 => now(),
            'updated_at'                 => now(),
        ]);
    }

    public function down(): void
    {
        Schema::dropIfExists('configuracion_asistencia');
    }
};