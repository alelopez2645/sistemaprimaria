<?php

use App\Models\CicloLectivo;
use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/**
 * Tabla `ciclo_periodos`.
 * ------------------------
 * Hasta ahora los 7 períodos DGE (bim1..if2) eran una constante fija en
 * CicloLectivo::PERIODOS y el único dato variable por ciclo era el array
 * `periodos_cerrados` (abierto/cerrado). Esto no permitía:
 *   - Definir fecha límite de carga de notas por período.
 *   - Agregar períodos/etapas de evaluación adicionales (ej: recuperatorios,
 *     instancias especiales) más allá de los 7 fijos.
 *
 * Esta tabla resuelve ambas cosas SIN tocar la lógica existente de
 * CalificacionDefinitivaService (que sigue operando sobre las claves fijas
 * bim1..if2/final): los períodos personalizados son adicionales, no
 * reemplazan a los normativos.
 *
 * `periodos_cerrados` (JSON en ciclos_lectivos) se mantiene como está, para
 * no romper BoletinController/DashboardEducativoController/tests que ya
 * dependen de él. Esta tabla se sincroniza con esa columna para los 7
 * períodos fijos y es la única fuente de verdad para los personalizados.
 */
return new class extends Migration
{
    public function up(): void
    {
        Schema::create('ciclo_periodos', function (Blueprint $table) {
            $table->id();
            $table->foreignId('ciclo_lectivo_id')->constrained('ciclos_lectivos')->cascadeOnDelete();
            $table->string('clave');           // 'bim1', 'if2', o clave custom generada
            $table->string('etiqueta');        // Texto visible, ej: "Recuperatorio Diciembre"
            $table->date('fecha_inicio')->nullable();
            $table->date('fecha_fin')->nullable();
            $table->unsignedSmallInteger('orden')->default(0);
            $table->boolean('personalizado')->default(false); // false = uno de los 7 DGE
            $table->boolean('cerrado')->default(false);
            $table->timestamps();

            $table->unique(['ciclo_lectivo_id', 'clave']);
        });

        // Backfill: crear filas para los 7 períodos DGE en todos los ciclos
        // ya existentes, respetando su estado actual de periodos_cerrados.
        $orden = array_flip(array_keys(CicloLectivo::PERIODOS_EDITABLES));

        CicloLectivo::all()->each(function (CicloLectivo $ciclo) use ($orden) {
            $cerrados = $ciclo->periodos_cerrados ?? [];

            foreach (CicloLectivo::PERIODOS_EDITABLES as $clave => $etiqueta) {
                $ciclo->periodos()->create([
                    'clave'         => $clave,
                    'etiqueta'      => $etiqueta,
                    'orden'         => $orden[$clave] ?? 0,
                    'personalizado' => false,
                    'cerrado'       => in_array($clave, $cerrados),
                ]);
            }
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('ciclo_periodos');
    }
};
