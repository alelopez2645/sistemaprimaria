<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('seccion_materia', function (Blueprint $table) {
            $table->id();
            $table->foreignId('seccion_id')->constrained('secciones')->onDelete('cascade');
            $table->foreignId('materia_id')->constrained('materias')->onDelete('cascade');
            $table->foreignId('docente_id')->nullable()->constrained('personal')->onDelete('set null');
            $table->timestamps();

            $table->unique(['seccion_id', 'materia_id']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('seccion_materia');
    }
};