<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('consultas_publicas', function (Blueprint $table) {
            $table->id();

            $table->string('nombre');
            $table->string('email');
            $table->string('telefono')->nullable();
            $table->text('mensaje');

            // De dónde vino la consulta dentro del mensajero (chip elegido, texto libre, etc.)
            $table->string('motivo')->nullable()->comment('Ej: Vacantes, Admisión, Visita, Consulta libre');

            $table->enum('estado', ['pendiente', 'atendida'])->default('pendiente');

            $table->foreignId('atendido_por_id')
                ->nullable()
                ->constrained('users')->onDelete('set null');
            $table->timestamp('atendido_at')->nullable();

            $table->string('ip')->nullable();

            $table->timestamps();

            $table->index(['estado', 'created_at']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('consultas_publicas');
    }
};
