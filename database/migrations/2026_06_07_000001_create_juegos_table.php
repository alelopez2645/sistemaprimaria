<?php
use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void
    {
        Schema::create('juegos', function (Blueprint $table) {
            $table->id();
            $table->string('nombre');
            $table->string('area'); // matematica, lengua, ciencias
            $table->string('tipo'); // accion, estrategia, puzzle
            $table->unsignedTinyInteger('grado_minimo'); // 1-7
            $table->unsignedTinyInteger('grado_maximo'); // 1-7
            $table->text('descripcion')->nullable();
            $table->string('icono_url')->nullable();
            $table->string('componente_react'); // nombre del componente JSX, ej: "GuerraDeCartasMagicas"
            $table->boolean('activo')->default(true);
            $table->timestamps();
        });
    }

    public function down(): void { Schema::dropIfExists('juegos'); }
};