<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Personal extends Model
{
    use HasFactory;

    protected $table = 'personal';

    protected $fillable = [
        'user_id', 'legajo', 'nombre', 'apellido', 'dni',
        'tipo', 'cargo', 'titulo', 'fecha_ingreso',
        'situacion_revista', 'domicilio', 'telefono',
        'email_personal', 'datos_medicos',
    ];

    protected $casts = [
        'fecha_ingreso' => 'date',
    ];

    public function usuario(): BelongsTo
    {
        return $this->belongsTo(User::class, 'user_id');
    }

    public function asistencias(): HasMany
    {
        return $this->hasMany(AsistenciaPersonal::class, 'personal_id');
    }

    public function licencias(): HasMany
    {
        return $this->hasMany(LicenciaPersonal::class, 'personal_id');
    }
}