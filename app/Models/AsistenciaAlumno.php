<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class AsistenciaAlumno extends Model
{
    protected $table = 'asistencia_alumnos';

    protected $fillable = [
        'alumno_id', 'seccion_id', 'fecha', 'estado',
        'observaciones', 'registrada_por',
    ];

    protected $casts = [
        'fecha' => 'date',
    ];

    public function alumno(): BelongsTo
    {
        return $this->belongsTo(Alumno::class, 'alumno_id');
    }

    public function seccion(): BelongsTo
    {
        return $this->belongsTo(Seccion::class, 'seccion_id');
    }

    public function registradaPor(): BelongsTo
    {
        return $this->belongsTo(User::class, 'registrada_por');
    }

    /**
     * Calcula el porcentaje de inasistencias de un alumno en una sección.
     * Considera ausente_injustificado + ausente_justificado como inasistencias.
     */
    public static function porcentajeInasistencias(int $alumnoId, int $seccionId): float
    {
        $total = static::where('alumno_id', $alumnoId)
            ->where('seccion_id', $seccionId)
            ->count();

        if ($total === 0) return 0.0;

        $ausencias = static::where('alumno_id', $alumnoId)
            ->where('seccion_id', $seccionId)
            ->whereIn('estado', ['ausente_injustificado', 'ausente_justificado'])
            ->count();

        return round(($ausencias / $total) * 100, 1);
    }
}