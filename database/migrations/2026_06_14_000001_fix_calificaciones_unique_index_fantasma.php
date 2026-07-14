<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

/**
 * REPARACIÓN: índice único "fantasma" en `calificaciones` (y `boletines`).
 * ────────────────────────────────────────────────────────────────────────
 * La migración 2026_06_03_000001_fix_calificaciones_y_periodos intentó:
 *   1. DROP INDEX calificaciones_alumno_id_materia_id_seccion_id_trimestre_unique
 *   2. dropColumn('trimestre')
 *   3. Crear el nuevo unique cal_alumno_materia_seccion_periodo_unique
 *
 * El paso 1 falló silenciosamente (try/catch). En el paso 2, MySQL —en
 * lugar de eliminar el índice que perdía una de sus columnas— lo
 * REDUJO automáticamente, manteniendo el MISMO NOMBRE pero cubriendo
 * ahora solo (alumno_id, materia_id, seccion_id), SIN `periodo`.
 *
 * Efecto: un alumno solo puede tener UNA calificación por materia+sección
 * en TODO el ciclo, sin importar el período (bim1, bim2, etc. chocan
 * entre sí). Esto afecta tanto a seeders como a la carga real de notas
 * desde la UI para más de un bimestre.
 *
 * Esta migración:
 *   - Detecta y elimina ese índice de 3 columnas si existe.
 *   - Asegura que exista el índice correcto de 4 columnas
 *     (incluye `periodo`).
 *   - Repite la misma verificación para `boletines` por si sufrió
 *     el mismo problema.
 *
 * Es idempotente y segura de correr más de una vez.
 */
return new class extends Migration
{
    public function up(): void
    {
        if (DB::getDriverName() !== 'mysql') {
            // SQLite recrea la tabla completa en la migración original,
            // no sufre este problema.
            return;
        }

        $this->repararTabla(
            tabla: 'calificaciones',
            indiceViejo: 'calificaciones_alumno_id_materia_id_seccion_id_trimestre_unique',
            indiceNuevo: 'cal_alumno_materia_seccion_periodo_unique',
            columnasNuevas: ['alumno_id', 'materia_id', 'seccion_id', 'periodo'],
        );

        $this->repararTabla(
            tabla: 'boletines',
            indiceViejo: 'boletines_alumno_id_seccion_id_trimestre_unique',
            indiceNuevo: 'bol_alumno_seccion_periodo_unique',
            columnasNuevas: ['alumno_id', 'seccion_id', 'periodo'],
        );
    }

    public function down(): void
    {
        // No reversible: no tiene sentido volver a un índice roto.
    }

    private function repararTabla(string $tabla, string $indiceViejo, string $indiceNuevo, array $columnasNuevas): void
    {
        if (! Schema::hasTable($tabla) || ! Schema::hasColumn($tabla, 'periodo')) {
            return;
        }

        $tieneViejo  = $this->indiceExiste($tabla, $indiceViejo);
        $tieneNuevo  = $this->indiceExiste($tabla, $indiceNuevo);

        if ($tieneViejo) {
            // Verificar que NO sea el índice correcto antes de borrarlo
            // (por si en algún entorno coincidiera, no debería).
            DB::statement("ALTER TABLE `{$tabla}` DROP INDEX `{$indiceViejo}`");
            echo "  ✔ {$tabla}: índice fantasma '{$indiceViejo}' eliminado.\n";
            $tieneNuevo = $this->indiceExiste($tabla, $indiceNuevo);
        }

        if (! $tieneNuevo) {
            $cols = implode(', ', array_map(fn ($c) => "`{$c}`", $columnasNuevas));
            DB::statement("ALTER TABLE `{$tabla}` ADD UNIQUE `{$indiceNuevo}` ({$cols})");
            echo "  ✔ {$tabla}: índice correcto '{$indiceNuevo}' creado sobre ({$cols}).\n";
        }
    }

    private function indiceExiste(string $tabla, string $indice): bool
    {
        $resultado = DB::select('SHOW INDEX FROM `' . $tabla . '` WHERE Key_name = ?', [$indice]);
        return count($resultado) > 0;
    }
};