<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('mensajes', function (Blueprint $table) {
            $table->id();

            $table->foreignId('emisor_id')
                ->constrained('users')->onDelete('cascade')
                ->comment('Usuario que envía');

            $table->foreignId('receptor_id')
                ->constrained('users')->onDelete('cascade')
                ->comment('Usuario que recibe');

            $table->foreignId('alumno_id')
                ->nullable()
                ->constrained('alumnos')->onDelete('set null')
                ->comment('Alumno al que refiere el mensaje (contexto)');

            $table->string('asunto');
            $table->text('contenido');

            $table->timestamp('leido_at')->nullable();

            $table->timestamps();

            $table->index(['receptor_id', 'leido_at']);
            $table->index(['emisor_id', 'created_at']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('mensajes');
    }
};
