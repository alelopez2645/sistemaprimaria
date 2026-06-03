<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('asistencia_alumnos', function (Blueprint $table) {
            $table->id();
            $table->foreignId('alumno_id')->constrained('alumnos')->onDelete('cascade');
            $table->foreignId('seccion_id')->constrained('secciones')->onDelete('cascade');
            $table->date('fecha');
            $table->enum('estado', [
                'presente',
                'ausente_injustificado',
                'ausente_justificado',
                'tardanza',
            ])->default('presente');
            $table->text('observaciones')->nullable();
            $table->foreignId('registrada_por')->nullable()->constrained('users')->onDelete('set null');
            $table->timestamps();

            // Un alumno solo puede tener un registro por sección por día
            $table->unique(['alumno_id', 'seccion_id', 'fecha']);
            $table->index(['seccion_id', 'fecha']);
            $table->index(['alumno_id', 'fecha']);
        });

        // Tabla de configuración de umbral de inasistencias
        Schema::create('configuracion_asistencia', function (Blueprint $table) {
            $table->id();
            $table->unsignedTinyInteger('umbral_porcentaje')->default(10); // % de inasistencias que dispara alerta
            $table->unsignedTinyInteger('umbral_critico')->default(20);    // % crítico
            $table->timestamps();
        });

        // Insertar configuración por defecto
        DB::table('configuracion_asistencia')->insert([
            'umbral_porcentaje' => 10,
            'umbral_critico'    => 20,
            'created_at'        => now(),
            'updated_at'        => now(),
        ]);
    }

    public function down(): void
    {
        Schema::dropIfExists('configuracion_asistencia');
        Schema::dropIfExists('asistencia_alumnos');
    }
};