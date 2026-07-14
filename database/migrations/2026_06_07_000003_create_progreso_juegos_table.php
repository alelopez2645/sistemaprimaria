<?php
use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void
    {
        Schema::create('progreso_juegos', function (Blueprint $table) {
            $table->id();
            $table->foreignId('alumno_id')->constrained('alumnos')->cascadeOnDelete();
            $table->foreignId('juego_id')->constrained('juegos')->cascadeOnDelete();
            $table->unsignedSmallInteger('puntaje')->default(0);
            $table->unsignedSmallInteger('tiempo_segundos')->nullable();
            $table->unsignedTinyInteger('respuestas_correctas')->default(0);
            $table->unsignedTinyInteger('respuestas_totales')->default(0);
            $table->timestamp('fecha')->useCurrent();
            $table->timestamps();
        });
    }

    public function down(): void { Schema::dropIfExists('progreso_juegos'); }
};