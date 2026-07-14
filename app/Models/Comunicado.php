<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Comunicado extends Model
{
    protected $table = 'comunicados';

    protected $fillable = [
        'autor_id', 'titulo', 'cuerpo', 'tipo', 'alcance',
        'grado_alcance', 'seccion_id', 'requiere_confirmacion',
        'publicado_at', 'adjunto_path',
    ];

    protected $casts = [
        'requiere_confirmacion' => 'boolean',
        'publicado_at'          => 'datetime',
    ];

    // ── Relaciones ────────────────────────────────────────────────────────────

    public function autor(): BelongsTo
    {
        return $this->belongsTo(Personal::class, 'autor_id');
    }

    public function seccion(): BelongsTo
    {
        return $this->belongsTo(Seccion::class, 'seccion_id');
    }

    public function confirmaciones(): HasMany
    {
        return $this->hasMany(ConfirmacionLectura::class, 'comunicado_id');
    }

    // ── Scopes ────────────────────────────────────────────────────────────────

    /** Solo comunicados publicados (no borradores). */
    public function scopePublicados($query)
    {
        return $query->whereNotNull('publicado_at');
    }

    /** Comunicados relevantes para un conjunto de secciones e instancias de grado. */
    public function scopeParaTutor($query, array $gradosIds, array $seccionesIds)
    {
        return $query->where(function ($q) use ($gradosIds, $seccionesIds) {
            $q->where('alcance', 'institucional')
              ->orWhere(function ($q2) use ($gradosIds) {
                  $q2->where('alcance', 'grado')
                     ->whereIn('grado_alcance', $gradosIds);
              })
              ->orWhere(function ($q2) use ($seccionesIds) {
                  $q2->where('alcance', 'seccion')
                     ->whereIn('seccion_id', $seccionesIds);
              });
        });
    }

    // ── Helpers ───────────────────────────────────────────────────────────────

    public function esBorrador(): bool
    {
        return is_null($this->publicado_at);
    }

    public function getTipoLabelAttribute(): string
    {
        return match ($this->tipo) {
            'circular' => 'Circular',
            'aviso'    => 'Aviso',
            'urgente'  => 'Urgente',
            default    => $this->tipo,
        };
    }

    public function getAlcanceLabelAttribute(): string
    {
        return match ($this->alcance) {
            'institucional' => 'Toda la institución',
            'grado'         => "{$this->grado_alcance}° grado",
            'seccion'       => $this->seccion
                ? "{$this->seccion->grado}° {$this->seccion->division} ({$this->seccion->turno})"
                : 'Sección específica',
            default => $this->alcance,
        };
    }
}
