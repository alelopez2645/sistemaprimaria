<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasOne;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;
use Laravel\Sanctum\HasApiTokens;

class User extends Authenticatable
{
    use HasApiTokens, HasFactory, Notifiable;

    protected $fillable = [
        'name',
        'email',
        'password',
        'role_id',
        'activo',
        'ultimo_acceso',
        'intentos_fallidos',
        'bloqueado_hasta',
    ];

    protected $hidden = [
        'password',
        'remember_token',
    ];

    protected $casts = [
        'email_verified_at' => 'datetime',
        'password'          => 'hashed',
        'activo'            => 'boolean',
        'ultimo_acceso'     => 'datetime',
        'bloqueado_hasta'   => 'datetime',
    ];

    // ── Relaciones ────────────────────────────────────────────────────────────

    public function role(): BelongsTo
    {
        return $this->belongsTo(Role::class, 'role_id');
    }

    public function personal(): HasOne
    {
        return $this->hasOne(Personal::class, 'user_id');
    }

    public function tutor(): HasOne
    {
        return $this->hasOne(Tutor::class, 'user_id');
    }

    public function alumno(): HasOne
    {
        return $this->hasOne(Alumno::class, 'user_id');
    }

    // ── Helpers ───────────────────────────────────────────────────────────────

    public function esDirector(): bool
    {
        return $this->role?->nombre === 'DIRECTOR';
    }

    public function esAdminTi(): bool
    {
        return $this->role?->nombre === 'ADMIN_TI';
    }

    public function esTutor(): bool
    {
        return $this->role?->nombre === 'TUTOR';
    }

    public function esDocente(): bool
    {
        return $this->role?->nombre === 'DOCENTE';
    }
}