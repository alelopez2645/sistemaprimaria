<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('tutores', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->nullable()->unique()->constrained('users')->onDelete('cascade');
            $table->string('nombre');
            $table->string('apellido');
            $table->string('dni')->unique();
            $table->enum('genero', ['masculino', 'femenino', 'otro'])->nullable();
            $table->enum('vinculo', ['padre', 'madre', 'tutor_legal', 'otro'])->default('padre');
            $table->string('telefono')->nullable();
            $table->string('email_personal')->nullable();
            $table->text('domicilio')->nullable();
            $table->string('ocupacion')->nullable();
            $table->boolean('activo')->default(true);
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('tutores');
    }
};