<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class CicloLectivo extends Model
{
    protected $table = 'ciclos_lectivos';

    /**
     * Períodos válidos según normativa DGE provincial.
     *
     * Orden: 4 bimestres → Nota Final → Etapas de Acompañamiento →
     * Calificación Definitiva (auto-calculada, NO editable manualmente).
     *
     * Lógica de "Calificación Definitiva" (ver CalificacionDefinitivaService):
     *   - Nota Final >= 6                  → Definitiva = Nota Final
     *   - Nota Final <  6  y 1ra Etapa >= 6 → Definitiva = 1ra Etapa
     *   - Nota Final <  6  y 1ra Etapa < 6  → Definitiva = 2da Etapa
     *     (la 2da etapa define la nota, sea cual sea el resultado)
     *
     * 'bim4' se mantiene por compatibilidad con datos existentes, aunque
     * el ciclo lectivo actual solo usa 3 bimestres.
     */
    public const PERIODOS = [
        'bim1'       => '1er Bimestre',
        'bim2'       => '2do Bimestre',
        'bim3'       => '3er Bimestre',
        'bim4'       => '4to Bimestre',
        'final'      => 'Nota Final',
        'if1'        => '1ra Etapa de Acompañamiento (Diciembre)',
        'if2'        => '2da Etapa de Acompañamiento (Febrero/Marzo)',
        'definitiva' => 'Calificación Definitiva',
    ];

    /**
     * Subconjunto de PERIODOS que el personal puede cargar manualmente
     * desde el formulario de Calificaciones. 'definitiva' queda excluida
     * a propósito: la calcula CalificacionDefinitivaService.
     */
    public const PERIODOS_EDITABLES = [
        'bim1'  => '1er Bimestre',
        'bim2'  => '2do Bimestre',
        'bim3'  => '3er Bimestre',
        'bim4'  => '4to Bimestre',
        'final' => 'Nota Final',
        'if1'   => '1ra Etapa de Acompañamiento (Diciembre)',
        'if2'   => '2da Etapa de Acompañamiento (Febrero/Marzo)',
    ];

    /** Período especial calculado automáticamente — nunca editable a mano. */
    public const PERIODO_DEFINITIVA = 'definitiva';

    protected $fillable = [
        'anio',
        'fecha_inicio',
        'fecha_fin',
        'estado',           // preparacion | activo | cerrado
        'observaciones',
        'periodos_cerrados', // JSON array: ["bim1","bim2"]
    ];

    protected $casts = [
        'fecha_inicio'      => 'date',
        'fecha_fin'         => 'date',
        'periodos_cerrados' => 'array',
    ];

    // ── Relaciones ────────────────────────────────────────────────────────────

    public function secciones(): HasMany
    {
        return $this->hasMany(Seccion::class, 'ciclo_lectivo_id');
    }

    /**
     * Períodos configurados de este ciclo: los 7 DGE + los personalizados
     * que el Director haya agregado. Ver CicloPeriodo.
     */
    public function periodos(): HasMany
    {
        return $this->hasMany(CicloPeriodo::class, 'ciclo_lectivo_id')->orderBy('orden');
    }

    /**
     * Todas las claves de período válidas para cargar calificaciones en
     * este ciclo puntual: las 7 editables normativas + las personalizadas
     * que tenga cargadas. 'definitiva' queda afuera a propósito.
     */
    public function clavesPeriodosEditables(): array
    {
        return $this->periodos()->pluck('clave')->all()
            ?: array_keys(self::PERIODOS_EDITABLES);
    }

    /**
     * Mapa clave => etiqueta de todos los períodos editables de este ciclo
     * (normativos + personalizados), para dropdowns de carga de notas.
     */
    public function periodosEditablesConEtiqueta(): array
    {
        $propios = $this->periodos()->pluck('etiqueta', 'clave')->all();
        return $propios ?: self::PERIODOS_EDITABLES;
    }

    // ── Helpers ───────────────────────────────────────────────────────────────

    /**
     * Retorna true si el período dado está cerrado en este ciclo.
     * Usado por CalificacionController para bloquear ediciones.
     * Prioriza la fila en ciclo_periodos (fuente de verdad actual); si el
     * período no tiene fila propia (ciclos viejos sin backfill), cae al
     * array legado `periodos_cerrados`.
     */
    public function periodoCerrado(string $periodo): bool
    {
        $fila = $this->periodos()->where('clave', $periodo)->first();
        if ($fila) {
            return $fila->cerrado;
        }

        $cerrados = $this->periodos_cerrados ?? [];
        return in_array($periodo, $cerrados);
    }

    /**
     * Retorna la etiqueta legible de un período.
     * Ej: 'bim1' → '1er Bimestre', 'definitiva' → 'Calificación Definitiva'
     */
    public static function labelPeriodo(string $periodo): string
    {
        return self::PERIODOS[$periodo] ?? $periodo;
    }
}
