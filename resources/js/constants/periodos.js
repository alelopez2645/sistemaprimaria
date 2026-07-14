/**
 * Etiquetas de período académico (normativa DGE provincial).
 *
 * Fuente única de verdad para el frontend — antes cada pantalla (Ciclos
 * Lectivos, Calificaciones, Boletines, Alumnos, Portal de Familias) tenía
 * su propia copia de este mapeo, y se fueron desincronizando con el tiempo
 * (algunas decían "1° Bim", otras "IF1", otras "1ra Instancia...").
 *
 * Debe reflejar exactamente App\Models\CicloLectivo::PERIODOS en el backend.
 * Si cambiás algo acá, cambialo también allá.
 */

// Todos los períodos, incluida 'definitiva' (se calcula sola, no se edita a mano).
export const PERIODOS = {
    bim1:       '1er Bimestre',
    bim2:       '2do Bimestre',
    bim3:       '3er Bimestre',
    bim4:       '4to Bimestre',
    final:      'Nota Final',
    if1:        '1ra Etapa de Acompañamiento (Diciembre)',
    if2:        '2da Etapa de Acompañamiento (Febrero/Marzo)',
    definitiva: 'Calificación Definitiva',
};

// Subconjunto que el personal puede cargar/cerrar/reabrir manualmente.
// 'definitiva' queda afuera a propósito: la calcula CalificacionDefinitivaService
// y nunca debería poder cerrarse/reabrirse ni cargarse como una nota más.
export const PERIODOS_EDITABLES = {
    bim1:  PERIODOS.bim1,
    bim2:  PERIODOS.bim2,
    bim3:  PERIODOS.bim3,
    bim4:  PERIODOS.bim4,
    final: PERIODOS.final,
    if1:   PERIODOS.if1,
    if2:   PERIODOS.if2,
};

// Orden de visualización recomendado (con 'definitiva' primero, por ser
// el resultado más relevante para quien consulta un boletín).
export const ORDEN_PERIODOS = ['definitiva', 'bim1', 'bim2', 'bim3', 'bim4', 'final', 'if1', 'if2'];
