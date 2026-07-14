<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class PersonalDocumento extends Model
{
    protected $table = 'personal_documentos';

    protected $fillable = [
        'personal_id', 'tipo', 'nombre_original', 'ruta', 'archivo_hash',
        'mime_type', 'tamano', 'subido_por',
    ];

    public function personal(): BelongsTo
    {
        return $this->belongsTo(Personal::class);
    }

    public function subidoPor(): BelongsTo
    {
        return $this->belongsTo(User::class, 'subido_por');
    }

    public function getEsImagenAttribute(): bool
    {
        return str_starts_with($this->mime_type, 'image/');
    }

    public function getEsPdfAttribute(): bool
    {
        return $this->mime_type === 'application/pdf';
    }

    public function getTamanoLegibleAttribute(): string
    {
        $bytes = $this->tamano;
        if ($bytes < 1024) {
            return $bytes . ' B';
        }
        if ($bytes < 1024 * 1024) {
            return round($bytes / 1024, 1) . ' KB';
        }
        return round($bytes / (1024 * 1024), 1) . ' MB';
    }
}
