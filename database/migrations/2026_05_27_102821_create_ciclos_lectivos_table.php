<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('ciclos_lectivos', function (Blueprint $table) {
            $table->id();
            $table->integer('anio')->unique(); // 2025, 2026, etc
            $table->date('fecha_inicio');
            $table->date('fecha_fin');
            $table->enum('estado', ['planeado', 'activo', 'cerrado'])->default('planeado');
            $table->text('observaciones')->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('ciclos_lectivos');
    }
};
