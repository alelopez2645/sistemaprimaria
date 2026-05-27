<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Calificacion extends Model
{
    protected $table = 'calificaciones';

    protected $fillable = [
        'alumno_id', 'materia_id', 'seccion_id', 'trimestre',
        'calificacion', 'observaciones', 'registrada_por', 'fecha_registro'
    ];

    protected $casts = [
        'calificacion' => 'decimal:2',
        'fecha_registro' => 'datetime',
    ];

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
}