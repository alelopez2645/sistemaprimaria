<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class CicloLectivo extends Model
{
    protected $table = 'ciclos_lectivos';

    /**
     * Períodos válidos según normativa DGE provincial.
     * Orden: 4 bimestres → final → instancias de fortalecimiento.
     */
    public const PERIODOS = [
        'bim1'  => '1° Bimestre',
        'bim2'  => '2° Bimestre',
        'bim3'  => '3° Bimestre',
        'bim4'  => '4° Bimestre',
        'final' => 'Nota Final',
        'if1'   => 'Instancia de Fortalecimiento 1',
        'if2'   => 'Instancia de Fortalecimiento 2',
    ];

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

    // ── Helpers ───────────────────────────────────────────────────────────────

    /**
     * Retorna true si el período dado está cerrado en este ciclo.
     * Usado por CalificacionController para bloquear ediciones.
     */
    public function periodoCerrado(string $periodo): bool
    {
        $cerrados = $this->periodos_cerrados ?? [];
        return in_array($periodo, $cerrados);
    }

    /**
     * Retorna la etiqueta legible de un período.
     * Ej: 'bim1' → '1° Bimestre'
     */
    public static function labelPeriodo(string $periodo): string
    {
        return self::PERIODOS[$periodo] ?? $periodo;
    }
}
