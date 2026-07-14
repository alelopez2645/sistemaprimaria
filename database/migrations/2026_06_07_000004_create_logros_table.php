<?php
use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void
    {
        Schema::create('logros', function (Blueprint $table) {
            $table->id();
            $table->string('nombre');
            $table->text('descripcion')->nullable();
            $table->json('criterio'); // {"juego_id": 1, "puntaje_minimo": 80}
            $table->string('icono_url')->nullable();
            $table->timestamps();
        });

        Schema::create('alumnos_logros', function (Blueprint $table) {
            $table->foreignId('alumno_id')->constrained('alumnos')->cascadeOnDelete();
            $table->foreignId('logro_id')->constrained('logros')->cascadeOnDelete();
            $table->timestamp('fecha_obtencion')->useCurrent();
            $table->primary(['alumno_id', 'logro_id']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('alumnos_logros');
        Schema::dropIfExists('logros');
    }
};