<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/**
 * Documentación adjunta de un agente de Personal (DNI escaneado, título,
 * CUPOF, certificados, etc). Los archivos se guardan en el disco privado
 * `local` (storage/app/personal_documentos/{personal_id}/...) y se sirven
 * únicamente a través de PersonalDocumentoController::ver(), que valida
 * permisos antes de mostrarlos — no son públicos.
 */
return new class extends Migration
{
    public function up(): void
    {
        Schema::create('personal_documentos', function (Blueprint $table) {
            $table->id();
            $table->foreignId('personal_id')->constrained('personal')->onDelete('cascade');
            $table->enum('tipo', ['dni', 'titulo', 'cupof', 'cv', 'certificado_medico', 'otro'])->default('otro');
            $table->string('nombre_original');
            $table->string('ruta');
            $table->string('mime_type');
            $table->unsignedBigInteger('tamano'); // bytes
            $table->foreignId('subido_por')->nullable()->constrained('users')->onDelete('set null');
            $table->timestamps();

            $table->index('personal_id');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('personal_documentos');
    }
};
