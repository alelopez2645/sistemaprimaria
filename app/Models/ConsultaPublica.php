<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class ConsultaPublica extends Model
{
    protected $table = 'consultas_publicas';

    protected $fillable = [
        'nombre', 'email', 'telefono', 'mensaje', 'motivo',
        'estado', 'atendido_por_id', 'atendido_at', 'ip',
    ];

    protected $casts = [
        'atendido_at' => 'datetime',
    ];

    // ── Relaciones ────────────────────────────────────────────────────────────

    public function atendidoPor(): BelongsTo
    {
        return $this->belongsTo(User::class, 'atendido_por_id');
    }

    // ── Scopes ────────────────────────────────────────────────────────────────

    public function scopePendientes($query)
    {
        return $query->where('estado', 'pendiente');
    }

    // ── Helpers ───────────────────────────────────────────────────────────────

    public function marcarAtendida(int $userId): void
    {
        $this->update([
            'estado'          => 'atendida',
            'atendido_por_id' => $userId,
            'atendido_at'     => now(),
        ]);
    }
}
