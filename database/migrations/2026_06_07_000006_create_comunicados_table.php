<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/**
 * FIX: usa Schema::hasTable() para no volver a crear 'comunicados'
 * si ya existe (la tabla fue creada por la migración 000001 original).
 * Solo crea 'confirmaciones_lectura' si todavía no existe.
 */
return new class extends Migration
{
    public function up(): void
    {
        // ── comunicados ───────────────────────────────────────────────────────
        // Si la tabla ya existe (creada por la migración 000001 original),
        // simplemente se omite. Si no existe, la crea.
        if (! Schema::hasTable('comunicados')) {
            Schema::create('comunicados', function (Blueprint $table) {
                $table->id();

                $table->foreignId('autor_id')
                    ->constrained('personal')
                    ->onDelete('cascade');

                $table->string('titulo');
                $table->text('cuerpo');

                $table->enum('tipo', ['circular', 'aviso', 'urgente'])->default('circular');
                $table->enum('alcance', ['institucional', 'grado', 'seccion'])->default('institucional');
                $table->integer('grado_alcance')->nullable();
                $table->foreignId('seccion_id')->nullable()->constrained('secciones')->onDelete('set null');

                $table->boolean('requiere_confirmacion')->default(true);
                $table->timestamp('publicado_at')->nullable();
                $table->string('adjunto_path')->nullable();

                $table->timestamps();

                $table->index(['alcance', 'publicado_at']);
                $table->index('seccion_id');
            });
        }

        // ── confirmaciones_lectura ────────────────────────────────────────────
        // Esta tabla ES NUEVA — siempre se crea si no existe.
        if (! Schema::hasTable('confirmaciones_lectura')) {
            Schema::create('confirmaciones_lectura', function (Blueprint $table) {
                $table->id();

                $table->foreignId('comunicado_id')
                    ->constrained('comunicados')
                    ->onDelete('cascade');

                $table->foreignId('tutor_id')
                    ->constrained('tutores')
                    ->onDelete('cascade');

                $table->foreignId('alumno_id')
                    ->constrained('alumnos')
                    ->onDelete('cascade');

                $table->timestamp('confirmado_at')->useCurrent();
                $table->string('ip', 45)->nullable();

                $table->timestamps();

                $table->unique(
                    ['comunicado_id', 'tutor_id', 'alumno_id'],
                    'conf_comunicado_tutor_alumno_unique'
                );
            });
        }
    }

    public function down(): void
    {
        Schema::dropIfExists('confirmaciones_lectura');
        Schema::dropIfExists('comunicados');
    }
};