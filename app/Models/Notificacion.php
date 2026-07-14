<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Notificacion extends Model
{
    protected $table = 'notificaciones';

    protected $fillable = [
        'emisor_id', 'receptor_id', 'notificacion_padre_id', 'titulo', 'mensaje',
        'tipo', 'modulo_origen', 'registro_origen_id', 'leida_at',
        'archivo_ruta', 'archivo_nombre', 'archivo_mime', 'archivo_tamano',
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

    public function padre(): BelongsTo
    {
        return $this->belongsTo(Notificacion::class, 'notificacion_padre_id');
    }

    public function respuestas(): HasMany
    {
        return $this->hasMany(Notificacion::class, 'notificacion_padre_id')->orderBy('created_at');
    }

    public function getEsLeidaAttribute(): bool
    {
        return !is_null($this->leida_at);
    }

    public function getTieneArchivoAttribute(): bool
    {
        return !is_null($this->archivo_ruta);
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
