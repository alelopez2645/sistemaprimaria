<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/**
 * CORRECCIÓN: eliminado el doble ;; en $table->id().
 * Se agrega archivo_hash directamente aquí (ya no hace falta la migración
 * add_encryption_hashes si se crea la tabla desde cero).
 */
return new class extends Migration
{
    public function up(): void
    {
        Schema::create('documentos', function (Blueprint $table) {
            $table->id();                                            // corregido: un solo ;
            $table->string('numero')->unique();                      // NOTA-2026-001, EXP-2026-001
            $table->string('titulo');
            $table->enum('tipo', ['nota', 'expediente', 'acta', 'circular', 'resolucion']);
            $table->text('descripcion')->nullable();
            $table->string('archivo_url')->nullable();               // ruta archivo cifrado
            $table->string('archivo_hash', 64)->nullable();          // SHA-256 para integridad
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