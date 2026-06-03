<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Calificacion extends Model
{
    protected $table = 'calificaciones';

    protected $fillable = [
        'alumno_id',
        'materia_id',
        'seccion_id',
        'periodo',               // bim1|bim2|bim3|bim4|final|if1|if2
        'escala',                // numerica | conceptual
        'calificacion',          // decimal 0-10 (cuando escala = numerica)
        'calificacion_conceptual', // MB|B|R|I (cuando escala = conceptual)
        'observaciones',
        'registrada_por',
        'fecha_registro',
    ];

    protected $casts = [
        'calificacion'  => 'decimal:2',
        'fecha_registro'=> 'datetime',
    ];

    // ── Relaciones ────────────────────────────────────────────────────────────

    public function alumno(): BelongsTo
    {
        return $this->belongsTo(Alumno::class, 'alumno_id');
    }

    public function materia(): BelongsTo
    {
        return $this->belongsTo(Materia::class, 'materia_id');
    }

    public function seccion(): BelongsTo
    {
        return $this->belongsTo(Seccion::class, 'seccion_id');
    }

    public function registradoPor(): BelongsTo
    {
        return $this->belongsTo(Personal::class, 'registrada_por');
    }

    // ── Helpers ───────────────────────────────────────────────────────────────

    /**
     * Retorna el valor de calificación como string legible
     * independientemente de la escala.
     */
    public function getValorAttribute(): string
    {
        if ($this->escala === 'conceptual') {
            return $this->calificacion_conceptual ?? '-';
        }

        return $this->calificacion !== null
            ? number_format((float) $this->calificacion, 2)
            : '-';
    }
}
