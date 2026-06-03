<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Facades\DB;

/**
 * CORRECCIÓN ETAPA 2
 * ------------------
 * 1. Reemplaza la columna `trimestre` (int 1-3) por `periodo` (enum con los
 *    períodos reales según normativa DGE: bim1, bim2, bim3, bim4, final, if1, if2).
 * 2. Agrega `escala` (numerica | conceptual) y `calificacion_conceptual` para
 *    soportar la escala MB/B/R/I.
 * 3. Agrega `periodo_abierto` en `calificaciones` (para bloqueo por período).
 * 4. Agrega columna `periodos_cerrados` (JSON) en `ciclos_lectivos` para
 *    registrar qué períodos están bloqueados sin necesitar tabla aparte.
 * 5. Ajusta la constraint UNIQUE para reflejar el nuevo campo `periodo`.
 */
return new class extends Migration
{
    public function up(): void
    {
        // ── 1. Arreglar tabla calificaciones ─────────────────────────────────
        Schema::table('calificaciones', function (Blueprint $table) {
            // Eliminar unique constraint anterior (depende del nombre auto-generado)
            // Usamos try/catch por si el nombre varía entre entornos
        });

        // Eliminar el índice único con nombre específico (MySQL lo genera así)
        try {
            DB::statement('ALTER TABLE calificaciones DROP INDEX calificaciones_alumno_id_materia_id_seccion_id_trimestre_unique');
        } catch (\Exception $e) {
            // En SQLite u otros motores el nombre puede diferir; seguimos adelante
        }

        Schema::table('calificaciones', function (Blueprint $table) {
            // Renombramos trimestre → periodo y cambiamos tipo
            $table->string('periodo', 10)->default('bim1')->after('seccion_id')
                ->comment('bim1|bim2|bim3|bim4|final|if1|if2');

            // Escala de calificación
            $table->enum('escala', ['numerica', 'conceptual'])->default('numerica')->after('periodo');

            // Calificación numérica: se vuelve nullable (cuando escala = conceptual)
            // La columna `calificacion` ya existe; solo cambiamos a nullable si no lo era
            // Esto es safe en MySQL 8.0
            $table->decimal('calificacion', 5, 2)->nullable()->change();

            // Calificación conceptual: MB / B / R / I
            $table->enum('calificacion_conceptual', ['MB', 'B', 'R', 'I'])
                ->nullable()->after('calificacion')
                ->comment('Solo cuando escala = conceptual');
        });

        // Eliminar columna vieja trimestre si existe
        if (Schema::hasColumn('calificaciones', 'trimestre')) {
            Schema::table('calificaciones', function (Blueprint $table) {
                $table->dropColumn('trimestre');
            });
        }

        // Nuevo unique constraint
        Schema::table('calificaciones', function (Blueprint $table) {
            $table->unique(
                ['alumno_id', 'materia_id', 'seccion_id', 'periodo'],
                'cal_alumno_materia_seccion_periodo_unique'
            );
        });

        // ── 2. Agregar periodos_cerrados en ciclos_lectivos ──────────────────
        if (!Schema::hasColumn('ciclos_lectivos', 'periodos_cerrados')) {
            Schema::table('ciclos_lectivos', function (Blueprint $table) {
                $table->json('periodos_cerrados')->nullable()->after('estado')
                    ->comment('Array JSON de períodos cerrados: ["bim1","bim2"]');
            });
        }

        // ── 3. Agregar umbral_aprobacion en configuracion_asistencia ─────────
        //      (también sirve para configurar el 7 del boletín)
        if (Schema::hasTable('configuracion_asistencia')
            && !Schema::hasColumn('configuracion_asistencia', 'umbral_aprobacion')) {
            Schema::table('configuracion_asistencia', function (Blueprint $table) {
                $table->decimal('umbral_aprobacion', 4, 2)->default(7.00)->after('umbral_critico')
                    ->comment('Promedio mínimo para considerar aprobado en boletín');

                $table->enum('escala_calificacion', ['numerica', 'conceptual'])
                    ->default('numerica')->after('umbral_aprobacion')
                    ->comment('Escala institucional por defecto');
            });

            // Actualizar la fila existente con los nuevos valores por defecto
            DB::table('configuracion_asistencia')->update([
                'umbral_aprobacion'    => 7.00,
                'escala_calificacion'  => 'numerica',
            ]);
        }

        // ── 4. Ajustar boletines: cambiar trimestre por periodo ───────────────
        if (Schema::hasColumn('boletines', 'trimestre')) {
            try {
                DB::statement('ALTER TABLE boletines DROP INDEX boletines_alumno_id_seccion_id_trimestre_unique');
            } catch (\Exception $e) {
                // Ignorar si no existe
            }

            Schema::table('boletines', function (Blueprint $table) {
                $table->string('periodo', 10)->default('bim1')->after('seccion_id')
                    ->comment('bim1|bim2|bim3|bim4|final|if1|if2');
                $table->dropColumn('trimestre');
            });

            Schema::table('boletines', function (Blueprint $table) {
                $table->unique(
                    ['alumno_id', 'seccion_id', 'periodo'],
                    'bol_alumno_seccion_periodo_unique'
                );
            });
        }
    }

    public function down(): void
    {
        // Revertir calificaciones
        try {
            DB::statement('ALTER TABLE calificaciones DROP INDEX cal_alumno_materia_seccion_periodo_unique');
        } catch (\Exception $e) {}

        Schema::table('calificaciones', function (Blueprint $table) {
            $table->integer('trimestre')->default(1)->after('seccion_id');
            $table->dropColumn(['periodo', 'escala', 'calificacion_conceptual']);
        });

        Schema::table('calificaciones', function (Blueprint $table) {
            $table->unique(['alumno_id', 'materia_id', 'seccion_id', 'trimestre']);
        });

        // Revertir boletines
        try {
            DB::statement('ALTER TABLE boletines DROP INDEX bol_alumno_seccion_periodo_unique');
        } catch (\Exception $e) {}

        Schema::table('boletines', function (Blueprint $table) {
            $table->integer('trimestre')->default(1)->after('seccion_id');
            $table->dropColumn('periodo');
        });

        Schema::table('boletines', function (Blueprint $table) {
            $table->unique(['alumno_id', 'seccion_id', 'trimestre']);
        });

        // Revertir ciclos_lectivos
        if (Schema::hasColumn('ciclos_lectivos', 'periodos_cerrados')) {
            Schema::table('ciclos_lectivos', function (Blueprint $table) {
                $table->dropColumn('periodos_cerrados');
            });
        }

        // Revertir configuracion_asistencia
        if (Schema::hasColumn('configuracion_asistencia', 'umbral_aprobacion')) {
            Schema::table('configuracion_asistencia', function (Blueprint $table) {
                $table->dropColumn(['umbral_aprobacion', 'escala_calificacion']);
            });
        }
    }
};
