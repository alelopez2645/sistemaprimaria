<?php
namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;

class Logro extends Model
{
    protected $fillable = ['nombre', 'descripcion', 'criterio', 'icono_url'];

    protected $casts = ['criterio' => 'array'];

    public function alumnos(): BelongsToMany
    {
        return $this->belongsToMany(Alumno::class, 'alumnos_logros')
            ->withPivot('fecha_obtencion');
    }
}