<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('documentos', function (Blueprint $table) {
            $table->id();;
            $table->string('numero')->unique();          // Ej: NOTA-2026-001, EXP-2026-001
            $table->string('titulo');
            $table->enum('tipo', ['nota', 'expediente', 'acta', 'circular', 'resolucion']);
            $table->text('descripcion')->nullable();
            $table->string('archivo_url')->nullable();   // PDF adjunto
            $table->enum('estado', ['borrador', 'activo', 'archivado'])->default('activo');
            $table->foreignId('creado_por')->nullable()->constrained('users')->onDelete('set null');
            $table->date('fecha_documento');
            $table->timestamps();

            $table->index(['tipo', 'estado']);
            $table->index('fecha_documento');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('documentos');
    }
};
