<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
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

    /**
     * Materias asignadas a esta sección con su docente responsable.
     * CORRECCIÓN: relación faltante que SeccionController usa con with(['materias']).
     */
    public function materias(): BelongsToMany
    {
        return $this->belongsToMany(Materia::class, 'seccion_materia')
            ->withPivot('docente_id')
            ->withTimestamps();
    }

    public function juegos(): BelongsToMany
{
    return $this->belongsToMany(Juego::class, 'juegos_habilitados_seccion')
        ->withPivot('habilitado_por', 'habilitado_en');
}
}
