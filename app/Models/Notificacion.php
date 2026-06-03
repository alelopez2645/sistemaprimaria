<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Notificacion extends Model
{
    protected $table = 'notificaciones';

    protected $fillable = [
        'emisor_id', 'receptor_id', 'titulo', 'mensaje',
        'tipo', 'modulo_origen', 'registro_origen_id', 'leida_at',
    ];

    protected $casts = [
        'leida_at' => 'datetime',
    ];

    public function emisor(): BelongsTo
    {
        return $this->belongsTo(User::class, 'emisor_id');
    }

    public function receptor(): BelongsTo
    {
        return $this->belongsTo(User::class, 'receptor_id');
    }

    public function getEsLeidaAttribute(): bool
    {
        return !is_null($this->leida_at);
    }

    /**
     * Envía una notificación interna a uno o más usuarios.
     */
    public static function enviar(
        int|array $receptorIds,
        string $titulo,
        string $mensaje,
        string $tipo = 'informacion',
        ?string $moduloOrigen = null,
        ?int $registroOrigenId = null
    ): void {
        $ids = is_array($receptorIds) ? $receptorIds : [$receptorIds];
        foreach ($ids as $receptorId) {
            static::create([
                'emisor_id'          => auth()->id(),
                'receptor_id'        => $receptorId,
                'titulo'             => $titulo,
                'mensaje'            => $mensaje,
                'tipo'               => $tipo,
                'modulo_origen'      => $moduloOrigen,
                'registro_origen_id' => $registroOrigenId,
            ]);
        }
    }
}
