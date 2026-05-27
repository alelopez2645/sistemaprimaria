<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('boletines', function (Blueprint $table) {
            $table->id();
            $table->foreignId('alumno_id')->constrained('alumnos')->onDelete('cascade');
            $table->foreignId('seccion_id')->constrained('secciones')->onDelete('cascade');
            $table->integer('trimestre'); // 1, 2, 3
            $table->decimal('promedio_general', 5, 2)->nullable();
            $table->text('observaciones_generales')->nullable();
            $table->enum('conducta', ['excelente', 'muy_buena', 'buena', 'regular', 'deficiente'])->nullable();
            $table->text('observaciones_conducta')->nullable();
            $table->boolean('aprobado')->default(true);
            $table->string('pdf_url')->nullable(); // ruta del PDF generado
            $table->timestamp('fecha_generacion')->nullable();
            $table->timestamps();

            $table->unique(['alumno_id', 'seccion_id', 'trimestre']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('boletines');
    }
};