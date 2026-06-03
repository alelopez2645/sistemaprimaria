<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Boletin extends Model
{
    protected $table = 'boletines';

    protected $fillable = [
        'alumno_id',
        'seccion_id',
        'periodo',               // bim1|bim2|bim3|bim4|final|if1|if2
        'promedio_general',
        'observaciones_generales',
        'conducta',
        'observaciones_conducta',
        'aprobado',
        'pdf_url',
        'fecha_generacion',
    ];

    protected $casts = [
        'promedio_general' => 'decimal:2',
        'aprobado'         => 'boolean',
        'fecha_generacion' => 'datetime',
    ];

    // ── Relaciones ────────────────────────────────────────────────────────────

    public function alumno(): BelongsTo
    {
        return $this->belongsTo(Alumno::class, 'alumno_id');
    }

    public function seccion(): BelongsTo
    {
        return $this->belongsTo(Seccion::class, 'seccion_id');
    }

    public function calificaciones(): HasMany
    {
        return $this->hasMany(Calificacion::class, 'alumno_id', 'alumno_id')
            ->where('seccion_id', $this->seccion_id)
            ->where('periodo', $this->periodo);
    }

    // ── Helpers ───────────────────────────────────────────────────────────────

    /** Etiqueta legible del período */
    public function getLabelPeriodoAttribute(): string
    {
        return CicloLectivo::labelPeriodo($this->periodo);
    }
}
