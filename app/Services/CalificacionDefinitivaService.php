<?php

namespace App\Services;

use App\Models\Calificacion;
use App\Models\CicloLectivo;

/**
 * Calcula automáticamente la "Calificación Definitiva" de un alumno en
 * una materia/sección, a partir de la cadena de evaluación:
 *
 *   Nota Final → 1ra Etapa de Acompañamiento → 2da Etapa de Acompañamiento
 *
 * Reglas (normativa DGE):
 *   1. Si "Nota Final" >= 6                → Definitiva = Nota Final.
 *   2. Si "Nota Final" <  6:
 *        - Si "1ra Etapa" >= 6         → Definitiva = 1ra Etapa.
 *        - Si "1ra Etapa" <  6:
 *            - Si existe "2da Etapa"   → Definitiva = 2da Etapa
 *              (sea cual sea su valor: es la última instancia).
 *
 * Para escala conceptual, "aprobar" significa que la calificación
 * conceptual NO sea 'I' (Insuficiente).
 *
 * Si en algún momento las condiciones para definir la Definitiva dejan
 * de cumplirse (por ejemplo, se corrige la Nota Final y ahora es >= 6
 * pero antes la Definitiva venía de la 1ra Etapa, o se elimina la
 * calificación de origen), este servicio recalcula desde cero y, si ya
 * no corresponde tener una Definitiva, la elimina.
 *
 * IMPORTANTE: este servicio es el ÚNICO lugar que debe escribir filas
 * con periodo = 'definitiva'. CalificacionController bloquea la edición
 * manual de ese período (ver PERIODOS_EDITABLES).
 */
class CalificacionDefinitivaService
{
    /** Períodos que alimentan el cálculo, en orden de evaluación. */
    private const CADENA = ['final', 'if1', 'if2'];

    /** Nota mínima (escala numérica) para considerarse aprobado. */
    private const NOTA_APROBACION = 6;

    /**
     * Recalcula (crea, actualiza o elimina) la Calificación Definitiva
     * de un alumno para una materia/sección específica.
     *
     * Se debe llamar después de crear, actualizar o eliminar una
     * calificación cuyo período sea 'final', 'if1' o 'if2'.
     */
    public function recalcular(int $alumnoId, int $materiaId, int $seccionId): void
    {
        $existentes = Calificacion::where('alumno_id', $alumnoId)
            ->where('materia_id', $materiaId)
            ->where('seccion_id', $seccionId)
            ->whereIn('periodo', self::CADENA)
            ->get()
            ->keyBy('periodo');

        $origen = $this->determinarOrigen($existentes);

        if ($origen) {
            Calificacion::updateOrCreate(
                [
                    'alumno_id'  => $alumnoId,
                    'materia_id' => $materiaId,
                    'seccion_id' => $seccionId,
                    'periodo'    => CicloLectivo::PERIODO_DEFINITIVA,
                ],
                [
                    'escala'                  => $origen->escala,
                    'calificacion'            => $origen->calificacion,
                    'calificacion_conceptual' => $origen->calificacion_conceptual,
                    'observaciones'           => 'Calculada automáticamente a partir de "'
                        . CicloLectivo::labelPeriodo($origen->periodo) . '".',
                    'registrada_por'          => $origen->registrada_por,
                    'fecha_registro'          => now(),
                ]
            );
        } else {
            // Las condiciones para fijar la Definitiva no están dadas
            // (todavía o ya no) → eliminar cualquier Definitiva previa
            // para que no quede una nota desactualizada.
            Calificacion::where([
                'alumno_id'  => $alumnoId,
                'materia_id' => $materiaId,
                'seccion_id' => $seccionId,
                'periodo'    => CicloLectivo::PERIODO_DEFINITIVA,
            ])->delete();
        }
    }

    /**
     * Determina cuál calificación de la cadena debe usarse como origen
     * de la Definitiva, o null si todavía no corresponde fijarla.
     *
     * @param \Illuminate\Support\Collection<string, Calificacion> $existentes
     */
    private function determinarOrigen($existentes): ?Calificacion
    {
        $final = $existentes->get('final');

        // Sin Nota Final todavía → no se puede determinar nada.
        if (! $final) {
            return null;
        }

        if ($this->aprobo($final)) {
            return $final;
        }

        // Nota Final < 6 → pasa a 1ra Etapa de Acompañamiento.
        $if1 = $existentes->get('if1');

        if (! $if1) {
            return null;
        }

        if ($this->aprobo($if1)) {
            return $if1;
        }

        // 1ra Etapa < 6 → pasa a 2da Etapa de Acompañamiento.
        // Esta es la última instancia: si existe, define la Definitiva
        // sea cual sea su resultado.
        $if2 = $existentes->get('if2');

        return $if2 ?: null;
    }

    /** True si la calificación dada se considera "aprobada" (>= 6 o no 'I'). */
    private function aprobo(Calificacion $cal): bool
    {
        if ($cal->escala === 'conceptual') {
            return $cal->calificacion_conceptual !== 'I';
        }

        return $cal->calificacion !== null
            && (float) $cal->calificacion >= self::NOTA_APROBACION;
    }
}
