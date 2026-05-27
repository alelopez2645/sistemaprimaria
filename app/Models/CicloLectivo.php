<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class CicloLectivo extends Model
{
    protected $table = 'ciclos_lectivos';

    protected $fillable = [
        'anio', 'fecha_inicio', 'fecha_fin', 'estado', 'observaciones'
    ];

    protected $casts = [
        'fecha_inicio' => 'date',
        'fecha_fin' => 'date',
    ];

    public function secciones(): HasMany
    {
        return $this->hasMany(Seccion::class, 'ciclo_lectivo_id');
    }
}