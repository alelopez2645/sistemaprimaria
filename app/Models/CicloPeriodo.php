<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

/**
 * Período de evaluación dentro de un ciclo lectivo.
 *
 * Cubre los 7 períodos normativos DGE (personalizado = false, creados
 * automáticamente al dar de alta el ciclo) y cualquier etapa de evaluación
 * adicional que el Director quiera agregar (personalizado = true).
 *
 * Los períodos personalizados NO participan en el cálculo automático de
 * "Calificación Definitiva" (ver CalificacionDefinitivaService) — esa
 * lógica sigue atada exclusivamente a final/if1/if2 por ser un requisito
 * normativo, no algo configurable.
 */
class CicloPeriodo extends Model
{
    protected $table = 'ciclo_periodos';

    protected $fillable = [
        'ciclo_lectivo_id',
        'clave',
        'etiqueta',
        'fecha_inicio',
        'fecha_fin',
        'orden',
        'personalizado',
        'cerrado',
    ];

    protected $casts = [
        'fecha_inicio'  => 'date',
        'fecha_fin'     => 'date',
        'personalizado' => 'boolean',
        'cerrado'       => 'boolean',
    ];

    public function cicloLectivo(): BelongsTo
    {
        return $this->belongsTo(CicloLectivo::class, 'ciclo_lectivo_id');
    }
}
