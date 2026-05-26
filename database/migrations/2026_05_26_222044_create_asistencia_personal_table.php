<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('asistencia_personal', function (Blueprint $table) {
            $table->id();
            $table->foreignId('personal_id')->constrained('personal')->onDelete('cascade');
            $table->date('fecha');
            $table->enum('estado', ['presente', 'ausente', 'licencia_con_goce', 'licencia_sin_goce', 'articulo_medico', 'franco', 'paro'])->default('presente');
            $table->text('observacion')->nullable();
            $table->foreignId('registrada_por')->nullable()->constrained('users')->onDelete('set null');
            $table->timestamps();
            
            $table->unique(['personal_id', 'fecha']);
            $table->index(['fecha']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('asistencia_personal');
    }
};