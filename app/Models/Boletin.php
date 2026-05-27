<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Boletin extends Model
{
    protected $table = 'boletines';

    protected $fillable = [
        'alumno_id', 'seccion_id', 'trimestre', 'promedio_general',
        'observaciones_generales', 'conducta', 'observaciones_conducta',
        'aprobado', 'pdf_url', 'fecha_generacion'
    ];

    protected $casts = [
        'promedio_general' => 'decimal:2',
        'aprobado' => 'boolean',
        'fecha_generacion' => 'datetime',
    ];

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
            ->where('trimestre', $this->trimestre);
    }
}