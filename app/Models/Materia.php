<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Materia extends Model
{
    protected $table = 'materias';

    protected $fillable = [
        'nombre', 'descripcion', 'horas_semanales', 'es_obligatoria'
    ];

    protected $casts = [
        'es_obligatoria' => 'boolean',
    ];

    public function secciones(): BelongsToMany
    {
        return $this->belongsToMany(Seccion::class, 'seccion_materia')
            ->withPivot('docente_id')
            ->withTimestamps();
    }

    public function calificaciones(): HasMany
    {
        return $this->hasMany(Calificacion::class, 'materia_id');
    }
}