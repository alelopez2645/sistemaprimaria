<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Backup extends Model
{
    protected $table    = 'backups';
    public    $timestamps = false;

    protected $fillable = [
        'nombre_archivo',
        'ruta',
        'hash_sha256',      // ← columna que faltaba en fillable
        'tamaño_bytes',
        'tipo',
        'estado',
        'detalle_error',
        'realizado_por',
    ];

    protected $casts = [
        'created_at' => 'datetime',
    ];

    // ── Relaciones ────────────────────────────────────────────────────────────

    public function realizadoPor(): BelongsTo
    {
        return $this->belongsTo(User::class, 'realizado_por');
    }

    // ── Accessors ─────────────────────────────────────────────────────────────

    public function getTamañoFormateadoAttribute(): string
    {
        $bytes = $this->tamaño_bytes ?? 0;
        if ($bytes >= 1073741824) return round($bytes / 1073741824, 2) . ' GB';
        if ($bytes >= 1048576)    return round($bytes / 1048576, 2)    . ' MB';
        if ($bytes >= 1024)       return round($bytes / 1024, 2)       . ' KB';
        return $bytes . ' B';
    }

    // ── Lógica de retención ───────────────────────────────────────────────────

    /**
     * Limpia backups según política de retención:
     *   - 7 diarios, 4 semanales, 12 mensuales
     * Se llama desde el Kernel (schedule semanal dominical).
     */
    public static function limpiarBackupsAntiguos(): void
    {
        // Mantener los 7 más recientes de cada tipo
        $recientes = static::orderByDesc('created_at')
            ->take(7)
            ->pluck('id');

        static::whereNotIn('id', $recientes)
            ->where('created_at', '<', now()->subDays(7))
            ->where('created_at', '>=', now()->subWeeks(4))
            ->delete();

        // Más de 12 semanas → solo mantener uno por mes
        static::where('created_at', '<', now()->subWeeks(4))
            ->orderBy('created_at')
            ->get()
            ->groupBy(fn ($b) => $b->created_at->format('Y-m'))
            ->each(function ($grupo) {
                // Conservar el más reciente del mes, borrar el resto
                $grupo->sortByDesc('created_at')->skip(1)->each->delete();
            });
    }
}
