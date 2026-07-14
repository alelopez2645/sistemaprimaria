<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class FcmToken extends Model
{
    protected $table = 'fcm_tokens';

    protected $fillable = ['user_id', 'token', 'plataforma', 'activo'];

    protected $casts = ['activo' => 'boolean'];

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    /** Registrar o renovar token para un usuario */
    public static function registrar(int $userId, string $token, string $plataforma = 'web'): static
    {
        return static::updateOrCreate(
            ['token' => $token],
            ['user_id' => $userId, 'plataforma' => $plataforma, 'activo' => true]
        );
    }

    /** Desactivar token (ej: logout) */
    public static function desactivar(string $token): void
    {
        static::where('token', $token)->update(['activo' => false]);
    }

    /** Tokens activos de un usuario */
    public static function activosPara(int $userId): \Illuminate\Support\Collection
    {
        return static::where('user_id', $userId)->where('activo', true)->pluck('token');
    }
}
