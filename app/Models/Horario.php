<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Horario extends Model
{
    protected $table = 'horarios';

    protected $fillable = [
        'seccion_id', 'materia_id', 'docente_id',
        'dia_semana', 'hora_inicio', 'hora_fin', 'aula',
    ];

    public const DIAS = [
        'lunes'     => 'Lunes',
        'martes'    => 'Martes',
        'miercoles' => 'Miércoles',
        'jueves'    => 'Jueves',
        'viernes'   => 'Viernes',
    ];

    public function seccion(): BelongsTo
    {
        return $this->belongsTo(Seccion::class, 'seccion_id');
    }

    public function materia(): BelongsTo
    {
        return $this->belongsTo(Materia::class, 'materia_id');
    }

    public function docente(): BelongsTo
    {
        return $this->belongsTo(Personal::class, 'docente_id');
    }

    /**
     * Detecta superposición horaria antes de guardar un horario:
     *  - la misma sección no puede tener dos materias al mismo tiempo
     *  - el mismo docente no puede estar en dos lugares al mismo tiempo
     *    (aunque sea en secciones distintas)
     *
     * @return array<int, string> mensajes de conflicto (vacío = sin conflictos)
     */
    public static function conflictos(
        int $seccionId,
        int $docenteId,
        string $diaSemana,
        string $horaInicio,
        string $horaFin,
        ?int $excluirId = null
    ): array {
        $seSuperpone = function ($query) use ($diaSemana, $horaInicio, $horaFin, $excluirId) {
            $query->where('dia_semana', $diaSemana)
                // Superposición clásica de intervalos: [inicio, fin) vs [inicio, fin)
                ->where('hora_inicio', '<', $horaFin)
                ->where('hora_fin', '>', $horaInicio);

            if ($excluirId) {
                $query->where('id', '!=', $excluirId);
            }
        };

        $conflictos = [];

        if (static::where('seccion_id', $seccionId)->where($seSuperpone)->exists()) {
            $conflictos[] = 'La sección ya tiene otra materia asignada en ese horario.';
        }

        if (static::where('docente_id', $docenteId)->where($seSuperpone)->exists()) {
            $conflictos[] = 'El docente ya tiene otra clase asignada en ese horario (en esta u otra sección).';
        }

        return $conflictos;
    }
}
