<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('licencias_personal', function (Blueprint $table) {
            $table->id();
            $table->foreignId('personal_id')->constrained('personal')->onDelete('cascade');
            $table->enum('tipo', ['con_goce', 'sin_goce', 'articulo_medico']);
            $table->date('fecha_inicio');
            $table->date('fecha_fin');
            $table->text('motivo');
            $table->string('adjunto_url')->nullable(); // Certificado médico, etc
            $table->enum('estado', ['solicitada', 'aprobada', 'rechazada'])->default('solicitada');
            $table->foreignId('solicitada_por')->nullable()->constrained('users')->onDelete('set null');
            $table->foreignId('aprobada_por')->nullable()->constrained('users')->onDelete('set null');
            $table->text('motivo_rechazo')->nullable();
            $table->timestamps();
            
            $table->index(['personal_id', 'estado']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('licencias_personal');
    }
};