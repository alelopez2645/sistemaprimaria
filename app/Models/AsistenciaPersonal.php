<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class AsistenciaPersonal extends Model
{
    protected $table = 'asistencia_personal';

    protected $fillable = [
        'personal_id', 'fecha', 'estado',
        'observacion', 'registrada_por'
    ];

    protected $casts = [
        'fecha' => 'date',
    ];

    public function personal(): BelongsTo
    {
        return $this->belongsTo(Personal::class, 'personal_id');
    }

    public function registradoPor(): BelongsTo
    {
        return $this->belongsTo(User::class, 'registrada_por');
    }
}