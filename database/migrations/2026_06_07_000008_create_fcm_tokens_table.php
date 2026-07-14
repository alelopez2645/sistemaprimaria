<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('fcm_tokens', function (Blueprint $table) {
            $table->id();

            $table->foreignId('user_id')
                ->constrained('users')->onDelete('cascade');

            $table->string('token', 512)->unique()
                ->comment('Token FCM del dispositivo');

            $table->string('plataforma', 20)->default('web')
                ->comment('web | android | ios');

            $table->boolean('activo')->default(true);

            $table->timestamps();

            $table->index(['user_id', 'activo']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('fcm_tokens');
    }
};
