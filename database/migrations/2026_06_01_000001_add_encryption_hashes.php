<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        // Agregar campo de hash SHA-256 a documentos para verificación de integridad
        Schema::table('documentos', function (Blueprint $table) {
            if (!Schema::hasColumn('documentos', 'archivo_hash')) {
                $table->string('archivo_hash')->nullable()->after('archivo_url')
                    ->comment('SHA-256 hash del archivo encriptado para verificación de integridad');
            }
        });

        // Agregar campo de hash SHA-256 a licencias_personal para verificación de integridad
        Schema::table('licencias_personal', function (Blueprint $table) {
            if (!Schema::hasColumn('licencias_personal', 'adjunto_hash')) {
                $table->string('adjunto_hash')->nullable()->after('adjunto_url')
                    ->comment('SHA-256 hash del adjunto encriptado para verificación de integridad');
            }
        });

        // Agregar campo de hash SHA-256 a backups para verificación de integridad
        Schema::table('backups', function (Blueprint $table) {
            if (!Schema::hasColumn('backups', 'hash_sha256')) {
                $table->string('hash_sha256')->nullable()->after('tamaño_bytes')
                    ->comment('SHA-256 hash del backup para verificación de integridad');
            }
        });
    }

    public function down(): void
    {
        Schema::table('documentos', function (Blueprint $table) {
            if (Schema::hasColumn('documentos', 'archivo_hash')) {
                $table->dropColumn('archivo_hash');
            }
        });

        Schema::table('licencias_personal', function (Blueprint $table) {
            if (Schema::hasColumn('licencias_personal', 'adjunto_hash')) {
                $table->dropColumn('adjunto_hash');
            }
        });

        Schema::table('backups', function (Blueprint $table) {
            if (Schema::hasColumn('backups', 'hash_sha256')) {
                $table->dropColumn('hash_sha256');
            }
        });
    }
};
