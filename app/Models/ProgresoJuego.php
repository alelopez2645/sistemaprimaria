<?php
namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class ProgresoJuego extends Model
{
    protected $table = 'progreso_juegos';

    protected $fillable = [
        'alumno_id', 'juego_id', 'puntaje',
        'tiempo_segundos', 'respuestas_correctas', 'respuestas_totales', 'fecha',
    ];

    protected $casts = ['fecha' => 'datetime'];

    public function alumno(): BelongsTo { return $this->belongsTo(Alumno::class); }
    public function juego(): BelongsTo  { return $this->belongsTo(Juego::class); }
}