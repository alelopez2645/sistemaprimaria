<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('calificaciones', function (Blueprint $table) {
            $table->id();
            $table->foreignId('alumno_id')->constrained('alumnos')->onDelete('cascade');
            $table->foreignId('materia_id')->constrained('materias')->onDelete('cascade');
            $table->foreignId('seccion_id')->constrained('secciones')->onDelete('cascade');
            $table->integer('trimestre'); // 1, 2, 3
            $table->decimal('calificacion', 5, 2)->nullable(); // 0-10
            $table->text('observaciones')->nullable();
            $table->foreignId('registrada_por')->nullable()->constrained('personal')->onDelete('set null');
            $table->timestamp('fecha_registro')->nullable();
            $table->timestamps();

            $table->unique(['alumno_id', 'materia_id', 'seccion_id', 'trimestre']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('calificaciones');
    }
};