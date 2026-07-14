<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use App\Models\Logro;
use App\Models\ProgresoJuego;

class Alumno extends Model
{
    protected $table = 'alumnos';

    protected $fillable = [
        'user_id', 'legajo', 'nombre', 'apellido', 'dni',
        'fecha_nacimiento', 'genero', 'domicilio', 'telefono',
        'datos_medicos', 'alergias', 'obra_social', 'activo',
    ];

    protected $casts = [
        'fecha_nacimiento' => 'date',
        'activo'           => 'boolean',
    ];

    // ── Relaciones ────────────────────────────────────────────────────────────

    public function usuario(): BelongsTo
    {
        return $this->belongsTo(User::class, 'user_id');
    }

    public function tutores(): BelongsToMany
    {
        return $this->belongsToMany(Tutor::class, 'alumnos_tutores')
            ->withPivot('es_responsable_principal', 'vinculo')
            ->withTimestamps();
    }

    public function inscripciones(): HasMany
    {
        return $this->hasMany(Inscripcion::class, 'alumno_id');
    }

    /**
     * CORRECCIÓN: relación faltante.
     * TutorAuthController y CalificacionController la necesitan.
     */
    public function calificaciones(): HasMany
    {
        return $this->hasMany(Calificacion::class, 'alumno_id');
    }

    /**
     * Asistencias del alumno (usadas en el portal de familias).
     */
    public function asistencias(): HasMany
    {
        return $this->hasMany(AsistenciaAlumno::class, 'alumno_id');
    }

    public function logros(): BelongsToMany
{
    return $this->belongsToMany(Logro::class, 'alumnos_logros')
        ->withPivot('fecha_obtencion')
        ->withTimestamps();
}

public function progresoJuegos(): HasMany
{
    return $this->hasMany(ProgresoJuego::class, 'alumno_id');
}
}
