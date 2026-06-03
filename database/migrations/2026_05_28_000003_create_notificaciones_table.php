<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('notificaciones', function (Blueprint $table) {
            $table->id();
            $table->foreignId('emisor_id')->nullable()->constrained('users')->onDelete('set null');
            $table->foreignId('receptor_id')->constrained('users')->onDelete('cascade');
            $table->string('titulo');
            $table->text('mensaje');
            $table->enum('tipo', ['informacion', 'alerta', 'urgente'])->default('informacion');
            $table->string('modulo_origen')->nullable(); // ej: 'licencias', 'asistencia'
            $table->unsignedBigInteger('registro_origen_id')->nullable();
            $table->timestamp('leida_at')->nullable();
            $table->timestamps();

            $table->index(['receptor_id', 'leida_at']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('notificaciones');
    }
};
