<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('backups', function (Blueprint $table) {
            $table->id();
            $table->string('nombre_archivo');
            $table->string('ruta');
            $table->string('hash_sha256', 64)->nullable();
            $table->unsignedBigInteger('tamaño_bytes')->nullable();
            $table->enum('tipo', ['manual', 'automatico'])->default('manual');
            $table->enum('estado', ['en_proceso', 'completado', 'fallido'])->default('en_proceso');
            $table->text('detalle_error')->nullable();
            $table->foreignId('realizado_por')->nullable()->constrained('users')->onDelete('set null');
            $table->timestamp('created_at')->useCurrent();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('backups');
    }
};