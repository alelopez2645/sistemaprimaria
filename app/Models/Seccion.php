<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Seccion extends Model
{
    protected $table = 'secciones';

    protected $fillable = [
        'ciclo_lectivo_id', 'grado', 'division', 'turno',
        'docente_titular_id', 'capacidad'
    ];

    public function cicloLectivo(): BelongsTo
    {
        return $this->belongsTo(CicloLectivo::class, 'ciclo_lectivo_id');
    }

    public function docenteTitular(): BelongsTo
    {
        return $this->belongsTo(Personal::class, 'docente_titular_id');
    }

    public function inscripciones(): HasMany
    {
        return $this->hasMany(Inscripcion::class, 'seccion_id');
    }

    public function alumnos()
    {
        return $this->hasManyThrough(
            Alumno::class,
            Inscripcion::class,
            'seccion_id',
            'id',
            'id',
            'alumno_id'
        );
    }
}