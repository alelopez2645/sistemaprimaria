<?php
use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void
    {
        Schema::create('records_personales', function (Blueprint $table) {
            $table->id();
            $table->foreignId('alumno_id')->constrained('alumnos')->cascadeOnDelete();
            $table->foreignId('juego_id')->constrained('juegos')->cascadeOnDelete();
            $table->string('tipo_record'); // 'puntaje' | 'tiempo'
            $table->unsignedSmallInteger('valor');
            $table->timestamps();
            $table->unique(['alumno_id', 'juego_id', 'tipo_record']);
        });
    }

    public function down(): void { Schema::dropIfExists('records_personales'); }
};