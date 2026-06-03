<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class AsistenciaPersonal extends Model
{
    use HasFactory;

    protected $table = 'asistencia_personal';

    protected $fillable = [
        'personal_id', 'fecha', 'estado',
        'observacion', 'registrada_por',
    ];

    // 'date:Y-m-d' en lugar de 'date' para que updateOrCreate compare
    // el string exacto sin conversión Carbon, resolviendo el fallo en SQLite
    protected $casts = [
        'fecha' => 'date:Y-m-d',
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