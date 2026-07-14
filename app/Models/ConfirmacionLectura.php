<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class ConfirmacionLectura extends Model
{
    protected $table = 'confirmaciones_lectura';

    protected $fillable = [
        'comunicado_id', 'tutor_id', 'alumno_id', 'confirmado_at', 'ip',
    ];

    protected $casts = [
        'confirmado_at' => 'datetime',
    ];

    // ── Relaciones ────────────────────────────────────────────────────────────

    public function comunicado(): BelongsTo
    {
        return $this->belongsTo(Comunicado::class, 'comunicado_id');
    }

    public function tutor(): BelongsTo
    {
        return $this->belongsTo(Tutor::class, 'tutor_id');
    }

    public function alumno(): BelongsTo
    {
        return $this->belongsTo(Alumno::class, 'alumno_id');
    }
}
