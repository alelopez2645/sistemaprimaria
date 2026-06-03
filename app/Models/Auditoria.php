<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Support\Facades\Request;

class Auditoria extends Model
{
    protected $table = 'auditoria';

    // Registro inmutable: solo created_at, sin updated_at
    public $timestamps = false;

    protected $fillable = [
        'user_id', 'modulo', 'accion', 'registro_id',
        'datos_anteriores', 'datos_nuevos', 'ip', 'user_agent',
    ];

    protected $casts = [
        'datos_anteriores' => 'array',
        'datos_nuevos'     => 'array',
        'created_at'       => 'datetime',
    ];

    // ── Inmutabilidad ─────────────────────────────────────────────────────────

    public function save(array $options = []): bool
    {
        if (! $this->exists) {
            $this->created_at = now();
            return parent::save($options);
        }
        // Lanza excepción en lugar de ignorar silenciosamente
        // para que los tests y el código llamador detecten el error
        throw new \RuntimeException('Los registros de auditoría son inmutables y no pueden modificarse.');
    }

    public function delete(): bool|null
    {
        throw new \RuntimeException('Los registros de auditoría son inmutables y no pueden eliminarse.');
    }

    // ── Relaciones ────────────────────────────────────────────────────────────

    public function usuario(): BelongsTo
    {
        return $this->belongsTo(User::class, 'user_id');
    }

    // ── Helper de registro ────────────────────────────────────────────────────

    public static function registrar(
        string $modulo,
        string $accion,
        ?int $registroId = null,
        ?array $anterior = null,
        ?array $nuevo = null
    ): self {
        return static::create([
            'user_id'          => auth()->id(),
            'modulo'           => $modulo,
            'accion'           => $accion,
            'registro_id'      => $registroId,
            'datos_anteriores' => $anterior,
            'datos_nuevos'     => $nuevo,
            'ip'               => Request::ip(),
            'user_agent'       => Request::userAgent(),
        ]);
    }
}