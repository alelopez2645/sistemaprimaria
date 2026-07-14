<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/**
 * Días no laborables (feriados, asuetos, paros institucionales, etc.)
 * Se usan para: (a) no exigir el registro de asistencia esos días, y
 * (b) marcarlos visualmente en la grilla de Historial.
 */
return new class extends Migration
{
    public function up(): void
    {
        Schema::create('feriados', function (Blueprint $table) {
            $table->id();
            $table->date('fecha')->unique();
            $table->string('descripcion');
            $table->enum('tipo', ['feriado', 'asueto', 'otro'])->default('feriado');
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('feriados');
    }
};
