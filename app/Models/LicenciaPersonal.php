<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class LicenciaPersonal extends Model
{
    use HasFactory;

    protected $table = 'licencias_personal';

    protected $fillable = [
        'personal_id', 'tipo', 'fecha_inicio', 'fecha_fin',
        'motivo', 'adjunto_url', 'adjunto_hash', 'estado',
        'solicitada_por', 'aprobada_por', 'motivo_rechazo',
    ];

    protected $casts = [
        'fecha_inicio' => 'date',
        'fecha_fin'    => 'date',
    ];

    public function personal(): BelongsTo
    {
        return $this->belongsTo(Personal::class, 'personal_id');
    }

    public function solicitadaPor(): BelongsTo
    {
        return $this->belongsTo(User::class, 'solicitada_por');
    }

    public function aprobadaPor(): BelongsTo
    {
        return $this->belongsTo(User::class, 'aprobada_por');
    }
}