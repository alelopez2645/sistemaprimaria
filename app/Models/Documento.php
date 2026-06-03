<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Documento extends Model
{
    protected $table = 'documentos';

    protected $fillable = [
        'numero', 'titulo', 'tipo', 'descripcion',
        'archivo_url', 'archivo_hash', 'estado', 'creado_por', 'fecha_documento',
    ];

    protected $casts = [
        'fecha_documento' => 'date',
    ];

    public function creadoPor(): BelongsTo
    {
        return $this->belongsTo(User::class, 'creado_por');
    }

    /**
     * Genera el número correlativo según el tipo y año.
     */
    public static function generarNumero(string $tipo): string
    {
        $prefijos = [
            'nota'       => 'NOTA',
            'expediente' => 'EXP',
            'acta'       => 'ACTA',
            'circular'   => 'CIRC',
            'resolucion' => 'RES',
        ];
        $prefijo = $prefijos[$tipo] ?? strtoupper($tipo);
        $año     = now()->year;

        $ultimo = static::where('tipo', $tipo)
            ->whereYear('created_at', $año)
            ->count();

        return "{$prefijo}-{$año}-" . str_pad($ultimo + 1, 4, '0', STR_PAD_LEFT);
    }
}
