<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;

class Tutor extends Model
{
    use HasFactory;

    protected $table = 'tutores';

    protected $fillable = [
        'user_id', 'nombre', 'apellido', 'dni', 'genero',
        'vinculo', 'telefono', 'email_personal', 'domicilio',
        'ocupacion', 'activo',
    ];

    protected $casts = ['activo' => 'boolean'];

    public function usuario(): BelongsTo
    {
        return $this->belongsTo(User::class, 'user_id');
    }

    public function alumnos(): BelongsToMany
    {
        return $this->belongsToMany(Alumno::class, 'alumnos_tutores')
            ->withPivot('es_responsable_principal', 'vinculo')
            ->withTimestamps();
    }
}
