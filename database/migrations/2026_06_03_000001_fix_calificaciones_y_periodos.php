<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Facades\DB;

/**
 * CORRECCIÓN ETAPA 2
 * ------------------
 * 1. Reemplaza `trimestre` (int) por `periodo` (string: bim1-bim4, final, if1, if2).
 * 2. Agrega `escala` y `calificacion_conceptual` para escala MB/B/R/I.
 * 3. Agrega `periodos_cerrados` en ciclos_lectivos.
 * 4. Ajusta la constraint UNIQUE.
 *
 * CORRECCIÓN SQLITE (tests):
 * SQLite no permite DROP COLUMN sobre columnas referenciadas en un índice.
 * La solución es detectar el driver y usar la estrategia adecuada:
 *   - MySQL: DROP INDEX via DB::statement + dropColumn normal.
 *   - SQLite: recrear la tabla completa (Schema::create después de drop).
 */
return new class extends Migration
{
    public function up(): void
    {
        $driver = DB::getDriverName();

        // ── Calificaciones ────────────────────────────────────────────────────
        if ($driver === 'sqlite') {
            $this->fixCalificacionesSqlite();
        } else {
            $this->fixCalificacionesMysql();
        }

        // ── Boletines ─────────────────────────────────────────────────────────
        if (Schema::hasColumn('boletines', 'trimestre')) {
            if ($driver === 'sqlite') {
                $this->fixBoletinesSqlite();
            } else {
                $this->fixBoletinesMysql();
            }
        }

        // ── ciclos_lectivos: periodos_cerrados ────────────────────────────────
        if (!Schema::hasColumn('ciclos_lectivos', 'periodos_cerrados')) {
            Schema::table('ciclos_lectivos', function (Blueprint $table) {
                $table->json('periodos_cerrados')->nullable()->after('estado')
                    ->comment('Array JSON de períodos cerrados: ["bim1","bim2"]');
            });
        }

        // ── configuracion_asistencia: umbral + escala ─────────────────────────
        if (Schema::hasTable('configuracion_asistencia')
            && !Schema::hasColumn('configuracion_asistencia', 'umbral_aprobacion')) {
            Schema::table('configuracion_asistencia', function (Blueprint $table) {
                $table->decimal('umbral_aprobacion', 4, 2)->default(7.00)->after('umbral_critico');
                $table->enum('escala_calificacion', ['numerica', 'conceptual'])
                    ->default('numerica')->after('umbral_aprobacion');
            });
            DB::table('configuracion_asistencia')->update([
                'umbral_aprobacion'   => 7.00,
                'escala_calificacion' => 'numerica',
            ]);
        }
    }

    // ── MySQL: DROP INDEX via statement, luego alteraciones normales ──────────

    private function fixCalificacionesMysql(): void
    {
        try {
            DB::statement('ALTER TABLE calificaciones DROP INDEX calificaciones_alumno_id_materia_id_seccion_id_trimestre_unique');
        } catch (\Exception $e) { /* ya no existe */ }

        Schema::table('calificaciones', function (Blueprint $table) {
            $table->string('periodo', 10)->default('bim1')->after('seccion_id');
            $table->enum('escala', ['numerica', 'conceptual'])->default('numerica')->after('periodo');
            $table->decimal('calificacion', 5, 2)->nullable()->change();
            $table->enum('calificacion_conceptual', ['MB', 'B', 'R', 'I'])->nullable()->after('calificacion');
        });

        if (Schema::hasColumn('calificaciones', 'trimestre')) {
            Schema::table('calificaciones', function (Blueprint $table) {
                $table->dropColumn('trimestre');
            });
        }

        Schema::table('calificaciones', function (Blueprint $table) {
            $table->unique(
                ['alumno_id', 'materia_id', 'seccion_id', 'periodo'],
                'cal_alumno_materia_seccion_periodo_unique'
            );
        });
    }

    private function fixBoletinesMysql(): void
    {
        try {
            DB::statement('ALTER TABLE boletines DROP INDEX boletines_alumno_id_seccion_id_trimestre_unique');
        } catch (\Exception $e) { /* ya no existe */ }

        Schema::table('boletines', function (Blueprint $table) {
            $table->string('periodo', 10)->default('bim1')->after('seccion_id');
            $table->dropColumn('trimestre');
        });

        Schema::table('boletines', function (Blueprint $table) {
            $table->unique(
                ['alumno_id', 'seccion_id', 'periodo'],
                'bol_alumno_seccion_periodo_unique'
            );
        });
    }

    // ── SQLite: recrear tabla (no soporta DROP COLUMN con índices dependientes) ─

    private function fixCalificacionesSqlite(): void
    {
        // 1. Volcar datos existentes
        $rows = DB::table('calificaciones')->get();

        // 2. Eliminar y recrear con la nueva estructura
        Schema::drop('calificaciones');
        Schema::create('calificaciones', function (Blueprint $table) {
            $table->id();
            $table->foreignId('alumno_id')->constrained('alumnos')->onDelete('cascade');
            $table->foreignId('materia_id')->constrained('materias')->onDelete('cascade');
            $table->foreignId('seccion_id')->constrained('secciones')->onDelete('cascade');
            $table->string('periodo', 10)->default('bim1')
                ->comment('bim1|bim2|bim3|bim4|final|if1|if2');
            $table->enum('escala', ['numerica', 'conceptual'])->default('numerica');
            $table->decimal('calificacion', 5, 2)->nullable();
            $table->enum('calificacion_conceptual', ['MB', 'B', 'R', 'I'])->nullable()
                ->comment('Solo cuando escala = conceptual');
            $table->text('observaciones')->nullable();
            $table->foreignId('registrada_por')->nullable()->constrained('personal')->onDelete('set null');
            $table->timestamp('fecha_registro')->nullable();
            $table->timestamps();

            $table->unique(
                ['alumno_id', 'materia_id', 'seccion_id', 'periodo'],
                'cal_alumno_materia_seccion_periodo_unique'
            );
        });

        // 3. Reinsertar datos convirtiendo trimestre → periodo
        foreach ($rows as $row) {
            $periodoMap = [1 => 'bim1', 2 => 'bim2', 3 => 'bim3'];
            $periodo    = $periodoMap[$row->trimestre ?? 1] ?? 'bim1';

            DB::table('calificaciones')->insert([
                'id'             => $row->id,
                'alumno_id'      => $row->alumno_id,
                'materia_id'     => $row->materia_id,
                'seccion_id'     => $row->seccion_id,
                'periodo'        => $periodo,
                'escala'         => 'numerica',
                'calificacion'   => $row->calificacion ?? null,
                'calificacion_conceptual' => null,
                'observaciones'  => $row->observaciones ?? null,
                'registrada_por' => $row->registrada_por ?? null,
                'fecha_registro' => $row->fecha_registro ?? null,
                'created_at'     => $row->created_at ?? now(),
                'updated_at'     => $row->updated_at ?? now(),
            ]);
        }
    }

    private function fixBoletinesSqlite(): void
    {
        $rows = DB::table('boletines')->get();

        Schema::drop('boletines');
        Schema::create('boletines', function (Blueprint $table) {
            $table->id();
            $table->foreignId('alumno_id')->constrained('alumnos')->onDelete('cascade');
            $table->foreignId('seccion_id')->constrained('secciones')->onDelete('cascade');
            $table->string('periodo', 10)->default('bim1')
                ->comment('bim1|bim2|bim3|bim4|final|if1|if2');
            $table->decimal('promedio_general', 5, 2)->nullable();
            $table->text('observaciones_generales')->nullable();
            $table->enum('conducta', ['excelente', 'muy_buena', 'buena', 'regular', 'deficiente'])->nullable();
            $table->text('observaciones_conducta')->nullable();
            $table->boolean('aprobado')->default(true);
            $table->string('pdf_url')->nullable();
            $table->timestamp('fecha_generacion')->nullable();
            $table->timestamps();

            $table->unique(
                ['alumno_id', 'seccion_id', 'periodo'],
                'bol_alumno_seccion_periodo_unique'
            );
        });

        $periodoMap = [1 => 'bim1', 2 => 'bim2', 3 => 'bim3'];
        foreach ($rows as $row) {
            DB::table('boletines')->insert([
                'id'                      => $row->id,
                'alumno_id'               => $row->alumno_id,
                'seccion_id'              => $row->seccion_id,
                'periodo'                 => $periodoMap[$row->trimestre ?? 1] ?? 'bim1',
                'promedio_general'        => $row->promedio_general ?? null,
                'observaciones_generales' => $row->observaciones_generales ?? null,
                'conducta'                => $row->conducta ?? null,
                'observaciones_conducta'  => $row->observaciones_conducta ?? null,
                'aprobado'                => $row->aprobado ?? true,
                'pdf_url'                 => $row->pdf_url ?? null,
                'fecha_generacion'        => $row->fecha_generacion ?? null,
                'created_at'              => $row->created_at ?? now(),
                'updated_at'              => $row->updated_at ?? now(),
            ]);
        }
    }

    // ── down() ────────────────────────────────────────────────────────────────

    public function down(): void
    {
        $driver = DB::getDriverName();

        // Revertir calificaciones
        if ($driver === 'sqlite') {
            $rows = DB::table('calificaciones')->get();
            Schema::drop('calificaciones');
            Schema::create('calificaciones', function (Blueprint $table) {
                $table->id();
                $table->foreignId('alumno_id')->constrained('alumnos')->onDelete('cascade');
                $table->foreignId('materia_id')->constrained('materias')->onDelete('cascade');
                $table->foreignId('seccion_id')->constrained('secciones')->onDelete('cascade');
                $table->integer('trimestre');
                $table->decimal('calificacion', 5, 2)->nullable();
                $table->text('observaciones')->nullable();
                $table->foreignId('registrada_por')->nullable()->constrained('personal')->onDelete('set null');
                $table->timestamp('fecha_registro')->nullable();
                $table->timestamps();
                $table->unique(['alumno_id', 'materia_id', 'seccion_id', 'trimestre']);
            });
            $reverseMap = ['bim1' => 1, 'bim2' => 2, 'bim3' => 3, 'bim4' => 3, 'final' => 3, 'if1' => 3, 'if2' => 3];
            foreach ($rows as $row) {
                DB::table('calificaciones')->insert([
                    'id'             => $row->id,
                    'alumno_id'      => $row->alumno_id,
                    'materia_id'     => $row->materia_id,
                    'seccion_id'     => $row->seccion_id,
                    'trimestre'      => $reverseMap[$row->periodo ?? 'bim1'] ?? 1,
                    'calificacion'   => $row->calificacion ?? null,
                    'observaciones'  => $row->observaciones ?? null,
                    'registrada_por' => $row->registrada_por ?? null,
                    'fecha_registro' => $row->fecha_registro ?? null,
                    'created_at'     => $row->created_at ?? now(),
                    'updated_at'     => $row->updated_at ?? now(),
                ]);
            }
        } else {
            try { DB::statement('ALTER TABLE calificaciones DROP INDEX cal_alumno_materia_seccion_periodo_unique'); } catch (\Exception $e) {}
            Schema::table('calificaciones', function (Blueprint $table) {
                $table->integer('trimestre')->default(1)->after('seccion_id');
                $table->dropColumn(['periodo', 'escala', 'calificacion_conceptual']);
            });
            Schema::table('calificaciones', function (Blueprint $table) {
                $table->unique(['alumno_id', 'materia_id', 'seccion_id', 'trimestre']);
            });
        }

        // Revertir boletines
        if (Schema::hasColumn('boletines', 'periodo')) {
            if ($driver === 'sqlite') {
                $rows = DB::table('boletines')->get();
                Schema::drop('boletines');
                Schema::create('boletines', function (Blueprint $table) {
                    $table->id();
                    $table->foreignId('alumno_id')->constrained('alumnos')->onDelete('cascade');
                    $table->foreignId('seccion_id')->constrained('secciones')->onDelete('cascade');
                    $table->integer('trimestre');
                    $table->decimal('promedio_general', 5, 2)->nullable();
                    $table->text('observaciones_generales')->nullable();
                    $table->enum('conducta', ['excelente', 'muy_buena', 'buena', 'regular', 'deficiente'])->nullable();
                    $table->text('observaciones_conducta')->nullable();
                    $table->boolean('aprobado')->default(true);
                    $table->string('pdf_url')->nullable();
                    $table->timestamp('fecha_generacion')->nullable();
                    $table->timestamps();
                    $table->unique(['alumno_id', 'seccion_id', 'trimestre']);
                });
                $reverseMap = ['bim1' => 1, 'bim2' => 2, 'bim3' => 3, 'bim4' => 3, 'final' => 3, 'if1' => 3, 'if2' => 3];
                foreach ($rows as $row) {
                    DB::table('boletines')->insert([
                        'id'                      => $row->id,
                        'alumno_id'               => $row->alumno_id,
                        'seccion_id'              => $row->seccion_id,
                        'trimestre'               => $reverseMap[$row->periodo ?? 'bim1'] ?? 1,
                        'promedio_general'        => $row->promedio_general ?? null,
                        'observaciones_generales' => $row->observaciones_generales ?? null,
                        'conducta'                => $row->conducta ?? null,
                        'observaciones_conducta'  => $row->observaciones_conducta ?? null,
                        'aprobado'                => $row->aprobado ?? true,
                        'pdf_url'                 => $row->pdf_url ?? null,
                        'fecha_generacion'        => $row->fecha_generacion ?? null,
                        'created_at'              => $row->created_at ?? now(),
                        'updated_at'              => $row->updated_at ?? now(),
                    ]);
                }
            } else {
                try { DB::statement('ALTER TABLE boletines DROP INDEX bol_alumno_seccion_periodo_unique'); } catch (\Exception $e) {}
                Schema::table('boletines', function (Blueprint $table) {
                    $table->integer('trimestre')->default(1)->after('seccion_id');
                    $table->dropColumn('periodo');
                });
                Schema::table('boletines', function (Blueprint $table) {
                    $table->unique(['alumno_id', 'seccion_id', 'trimestre']);
                });
            }
        }

        // Revertir resto
        if (Schema::hasColumn('ciclos_lectivos', 'periodos_cerrados')) {
            Schema::table('ciclos_lectivos', function (Blueprint $table) {
                $table->dropColumn('periodos_cerrados');
            });
        }
        if (Schema::hasColumn('configuracion_asistencia', 'umbral_aprobacion')) {
            Schema::table('configuracion_asistencia', function (Blueprint $table) {
                $table->dropColumn(['umbral_aprobacion', 'escala_calificacion']);
            });
        }
    }
};
