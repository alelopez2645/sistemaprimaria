<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('personal', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->unique()->constrained('users')->onDelete('cascade');
            $table->string('legajo')->unique();
            $table->string('nombre');
            $table->string('apellido');
            $table->string('dni')->unique();
            $table->enum('tipo', ['docente', 'no_docente']);
            $table->string('cargo')->nullable(); // Para no docentes
            $table->string('titulo')->nullable(); // Para docentes
            $table->date('fecha_ingreso');
            $table->enum('situacion_revista', ['activo', 'licencia', 'jubilado'])->default('activo');
            $table->text('domicilio')->nullable();
            $table->string('telefono')->nullable();
            $table->string('email_personal')->nullable();
            $table->text('datos_medicos')->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('personal');
    }
};