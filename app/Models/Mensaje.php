<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Mensaje extends Model
{
    protected $table = 'mensajes';

    protected $fillable = [
        'emisor_id', 'receptor_id', 'alumno_id', 'asunto', 'contenido', 'leido_at',
    ];

    protected $casts = [
        'leido_at' => 'datetime',
    ];

    // ── Relaciones ────────────────────────────────────────────────────────────

    public function emisor(): BelongsTo
    {
        return $this->belongsTo(User::class, 'emisor_id');
    }

    public function receptor(): BelongsTo
    {
        return $this->belongsTo(User::class, 'receptor_id');
    }

    public function alumno(): BelongsTo
    {
        return $this->belongsTo(Alumno::class, 'alumno_id');
    }

    // ── Scopes ────────────────────────────────────────────────────────────────

    /** Mensajes recibidos por un usuario */
    public function scopeRecibidosPor($query, int $userId)
    {
        return $query->where('receptor_id', $userId);
    }

    /** Mensajes enviados por un usuario */
    public function scopeEnviadosPor($query, int $userId)
    {
        return $query->where('emisor_id', $userId);
    }

    /** Mensajes no leídos */
    public function scopeNoLeidos($query)
    {
        return $query->whereNull('leido_at');
    }

    // ── Helpers ───────────────────────────────────────────────────────────────

    public function marcarLeido(): void
    {
        if (! $this->leido_at) {
            $this->update(['leido_at' => now()]);
        }
    }

    public function estaLeido(): bool
    {
        return ! is_null($this->leido_at);
    }
}
