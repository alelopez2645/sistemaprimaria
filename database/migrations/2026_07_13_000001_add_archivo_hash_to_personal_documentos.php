<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/**
 * Los documentos de Personal (DNI, título, CUPOF, CV, certificado médico)
 * ahora se cifran con AES-256 vía EncriptacionService, igual que
 * `documentos` y `licencias_personal`. Se agrega `archivo_hash` para
 * poder verificar integridad al desencriptar, con el mismo patrón que
 * las otras dos tablas.
 */
return new class extends Migration
{
    public function up(): void
    {
        Schema::table('personal_documentos', function (Blueprint $table) {
            if (! Schema::hasColumn('personal_documentos', 'archivo_hash')) {
                $table->string('archivo_hash')->nullable()->after('ruta')
                    ->comment('SHA-256 hash del archivo encriptado para verificación de integridad');
            }
        });
    }

    public function down(): void
    {
        Schema::table('personal_documentos', function (Blueprint $table) {
            if (Schema::hasColumn('personal_documentos', 'archivo_hash')) {
                $table->dropColumn('archivo_hash');
            }
        });
    }
};
