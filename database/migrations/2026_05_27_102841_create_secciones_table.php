<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('secciones', function (Blueprint $table) {
            $table->id();
            $table->foreignId('ciclo_lectivo_id')->constrained('ciclos_lectivos')->onDelete('cascade');
            $table->integer('grado'); // 1 a 6
            $table->string('division'); // A, B, C
            $table->enum('turno', ['mañana', 'tarde'])->default('mañana');
            $table->foreignId('docente_titular_id')->nullable()->constrained('personal')->onDelete('set null');
            $table->integer('capacidad')->default(30);
            $table->timestamps();

            $table->unique(['ciclo_lectivo_id', 'grado', 'division', 'turno']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('secciones');
    }
};