<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('alumnos_tutores', function (Blueprint $table) {
            $table->id();
            $table->foreignId('alumno_id')->constrained('alumnos')->onDelete('cascade');
            $table->foreignId('tutor_id')->constrained('tutores')->onDelete('cascade');
            $table->boolean('es_responsable_principal')->default(false);
            $table->enum('vinculo', ['padre', 'madre', 'tutor_legal', 'otro'])->default('padre');
            $table->timestamps();

            $table->unique(['alumno_id', 'tutor_id']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('alumnos_tutores');
    }
};