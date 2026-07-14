<?php
use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void
    {
        Schema::create('juegos_habilitados_seccion', function (Blueprint $table) {
            $table->foreignId('juego_id')->constrained('juegos')->cascadeOnDelete();
            $table->foreignId('seccion_id')->constrained('secciones')->cascadeOnDelete();
            $table->foreignId('habilitado_por')->constrained('personal')->cascadeOnDelete();
            $table->timestamp('habilitado_en')->useCurrent();
            $table->primary(['juego_id', 'seccion_id']);
        });
    }

    public function down(): void { Schema::dropIfExists('juegos_habilitados_seccion'); }
};