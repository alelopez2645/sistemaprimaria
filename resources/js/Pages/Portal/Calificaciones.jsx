import { Link, usePage } from '@inertiajs/react';
import { PERIODOS as LABEL_PERIODO, ORDEN_PERIODOS } from '../../constants/periodos';

const COLOR_NOTA = (nota) => {
    if (nota === null || nota === undefined) return { bg: '#f3f4f6', text: '#6b7280' };
    if (nota >= 9)  return { bg: '#dcfce7', text: '#16a34a' };
    if (nota >= 7)  return { bg: '#dbeafe', text: '#1d4ed8' };
    if (nota >= 6)  return { bg: '#fef9c3', text: '#a16207' };
    return { bg: '#fee2e2', text: '#dc2626' };
};

const COLOR_CONCEPTUAL = (cal) => ({
    MB: { bg: '#dcfce7', text: '#16a34a' },
    B:  { bg: '#dbeafe', text: '#1d4ed8' },
    R:  { bg: '#fef9c3', text: '#a16207' },
    I:  { bg: '#fee2e2', text: '#dc2626' },
}[cal] ?? { bg: '#f3f4f6', text: '#6b7280' });

export default function Calificaciones() {
    const { alumno, calificaciones: rawCalificaciones, promedioGeneral } = usePage().props;

    /**
     * FIX: TutorAuthController enviaba las calificaciones como lista plana
     * (array de objetos). Esta página espera un objeto agrupado por período
     * { bim1: [...], bim2: [...] }.
     *
     * Acepta ambos formatos: si es array, agrupa en el cliente;
     * si ya es objeto agrupado (TutorAuthController actualizado), lo usa directo.
     */
    let agrupadas = rawCalificaciones ?? {};
    if (Array.isArray(rawCalificaciones)) {
        agrupadas = rawCalificaciones.reduce((acc, cal) => {
            const p = cal.periodo ?? 'desconocido';
            if (!acc[p]) acc[p] = [];
            acc[p].push(cal);
            return acc;
        }, {});
    }

    // Ordenar los períodos disponibles según ORDEN_PERIODOS
    const periodosConDatos = ORDEN_PERIODOS.filter(p => (agrupadas[p]?.length ?? 0) > 0);

    const tieneDefinitiva = (agrupadas['definitiva']?.length ?? 0) > 0;

    return (
        <div style={{ minHeight: '100vh', backgroundColor: '#f3f4f6', fontFamily: 'system-ui, -apple-system, sans-serif' }}>

            {/* ── Header ─────────────────────────────────────────────────────── */}
            <header style={{
                background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                color: 'white', padding: '1.25rem 2rem',
                display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                boxShadow: '0 2px 8px rgba(0,0,0,0.15)',
            }}>
                <div>
                    <h1 style={{ fontSize: '1.5rem', fontWeight: '700', margin: 0 }}>📊 Calificaciones</h1>
                    <p style={{ margin: '0.25rem 0 0', fontSize: '0.875rem', opacity: 0.9 }}>
                        {alumno?.apellido}, {alumno?.nombre} · Legajo {alumno?.legajo}
                    </p>
                </div>
                <Link href="/portal-familias/dashboard" style={{ backgroundColor: 'rgba(255,255,255,0.15)', color: 'white', padding: '0.5rem 1.25rem', borderRadius: '0.5rem', border: '1px solid rgba(255,255,255,0.3)', textDecoration: 'none', fontWeight: '500', fontSize: '0.875rem' }}>
                    ← Volver
                </Link>
            </header>

            <main style={{ maxWidth: '960px', margin: '2rem auto', padding: '0 1.5rem' }}>

                {/* ── Calificación Definitiva — card destacada ────────────────── */}
                {tieneDefinitiva && (
                    <div style={{
                        background: 'linear-gradient(135deg, #5b21b6, #7c3aed)',
                        borderRadius: '0.875rem', padding: '1.5rem',
                        marginBottom: '1.5rem', color: 'white',
                        boxShadow: '0 4px 12px rgba(91,33,182,0.35)',
                    }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                            <div>
                                <p style={{ margin: 0, fontSize: '0.8rem', opacity: 0.85, textTransform: 'uppercase', letterSpacing: '0.06em', fontWeight: '600' }}>
                                    🏁 Calificación Definitiva
                                </p>
                                <p style={{ margin: '0.25rem 0 0', fontSize: '0.8rem', opacity: 0.75 }}>
                                    Calculada automáticamente · Resultado final del ciclo lectivo
                                </p>
                            </div>
                            {promedioGeneral !== null && promedioGeneral !== undefined && (
                                <div style={{ textAlign: 'right' }}>
                                    <p style={{ margin: 0, fontSize: '0.75rem', opacity: 0.8 }}>Promedio general</p>
                                    <p style={{ margin: 0, fontSize: '2rem', fontWeight: '700' }}>{promedioGeneral.toFixed(1)}</p>
                                </div>
                            )}
                        </div>
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))', gap: '0.75rem' }}>
                            {agrupadas['definitiva'].map((cal, i) => {
                                const esConceptual = cal.escala === 'conceptual';
                                const valor = esConceptual ? (cal.calificacion_conceptual ?? '—') : (cal.calificacion != null ? Number(cal.calificacion).toFixed(1) : '—');
                                const numVal = esConceptual ? null : parseFloat(cal.calificacion);
                                const aprobado = esConceptual ? cal.calificacion_conceptual !== 'I' : numVal >= 6;
                                return (
                                    <div key={i} style={{ backgroundColor: aprobado ? 'rgba(255,255,255,0.2)' : 'rgba(239,68,68,0.4)', borderRadius: '0.625rem', padding: '0.75rem 1rem' }}>
                                        <p style={{ margin: '0 0 0.5rem', fontSize: '0.8rem', opacity: 0.9 }}>{cal.materia?.nombre ?? '—'}</p>
                                        <p style={{ margin: 0, fontSize: '1.75rem', fontWeight: '800' }}>{valor}</p>
                                        <p style={{ margin: '0.2rem 0 0', fontSize: '0.7rem', opacity: 0.8 }}>{aprobado ? '✓ Aprobado' : '✗ Desaprobado'}</p>
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                )}

                {/* ── Promedio (si no hay definitiva) ────────────────────────── */}
                {!tieneDefinitiva && promedioGeneral !== null && promedioGeneral !== undefined && (
                    <div style={{ backgroundColor: 'white', borderRadius: '0.75rem', padding: '1.25rem 1.5rem', marginBottom: '1.5rem', boxShadow: '0 1px 4px rgba(0,0,0,0.08)', border: '1px solid #e5e7eb', display: 'flex', alignItems: 'center', gap: '1.5rem' }}>
                        <div style={{ width: '72px', height: '72px', borderRadius: '50%', background: 'linear-gradient(135deg, #667eea, #764ba2)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', fontSize: '1.75rem', fontWeight: '700', flexShrink: 0 }}>
                            {promedioGeneral.toFixed(1)}
                        </div>
                        <div>
                            <p style={{ margin: 0, fontSize: '0.875rem', color: '#6b7280' }}>Promedio general (bimestres cursados)</p>
                            <p style={{ margin: '0.25rem 0 0', fontSize: '1.125rem', fontWeight: '600', color: promedioGeneral >= 7 ? '#16a34a' : promedioGeneral >= 6 ? '#d97706' : '#dc2626' }}>
                                {promedioGeneral >= 7 ? '✓ Promovido/a' : promedioGeneral >= 6 ? '⚠ En proceso' : '✗ En riesgo'}
                            </p>
                        </div>
                    </div>
                )}

                {/* ── Sin calificaciones ─────────────────────────────────────── */}
                {periodosConDatos.length === 0 && (
                    <div style={{ backgroundColor: 'white', borderRadius: '0.75rem', padding: '3rem', textAlign: 'center', color: '#6b7280', boxShadow: '0 1px 4px rgba(0,0,0,0.08)' }}>
                        <p style={{ fontSize: '2.5rem', margin: '0 0 1rem' }}>📋</p>
                        <p style={{ fontSize: '1.125rem', fontWeight: '500' }}>Aún no hay calificaciones cargadas para este alumno.</p>
                    </div>
                )}

                {/* ── Períodos (excluyendo definitiva, ya mostrada arriba) ───── */}
                {periodosConDatos.filter(p => p !== 'definitiva').map((periodo) => {
                    const items = agrupadas[periodo];
                    const label = LABEL_PERIODO[periodo] ?? periodo;
                    const esInstancia = ['if1', 'if2'].includes(periodo);
                    const esFinal = periodo === 'final';

                    return (
                        <div key={periodo} style={{ backgroundColor: 'white', borderRadius: '0.75rem', marginBottom: '1.25rem', boxShadow: '0 1px 4px rgba(0,0,0,0.08)', border: `1px solid ${esInstancia ? '#fde68a' : esFinal ? '#a5b4fc' : '#e5e7eb'}`, overflow: 'hidden' }}>
                            <div style={{ padding: '0.875rem 1.25rem', background: esInstancia ? 'linear-gradient(90deg, #d97706, #b45309)' : esFinal ? 'linear-gradient(90deg, #4f46e5, #7c3aed)' : 'linear-gradient(90deg, #667eea, #764ba2)' }}>
                                <h3 style={{ margin: 0, color: 'white', fontSize: '0.9375rem', fontWeight: '700' }}>{label}</h3>
                                {esInstancia && <p style={{ margin: '0.2rem 0 0', color: 'rgba(255,255,255,0.85)', fontSize: '0.75rem' }}>Instancia de acompañamiento pedagógico</p>}
                                {esFinal && <p style={{ margin: '0.2rem 0 0', color: 'rgba(255,255,255,0.85)', fontSize: '0.75rem' }}>Si es ≥ 6, define la Calificación Definitiva</p>}
                            </div>

                            <div style={{ overflowX: 'auto' }}>
                                <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.875rem' }}>
                                    <thead>
                                        <tr style={{ backgroundColor: '#f8fafc' }}>
                                            <th style={{ padding: '0.75rem 1.25rem', textAlign: 'left', color: '#374151', fontWeight: '600', borderBottom: '1px solid #e5e7eb' }}>Materia</th>
                                            <th style={{ padding: '0.75rem 1.25rem', textAlign: 'center', color: '#374151', fontWeight: '600', borderBottom: '1px solid #e5e7eb', width: '100px' }}>Nota</th>
                                            <th style={{ padding: '0.75rem 1.25rem', textAlign: 'left', color: '#374151', fontWeight: '600', borderBottom: '1px solid #e5e7eb' }}>Observaciones</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {items.map((cal, i) => {
                                            const esConceptual = cal.escala === 'conceptual';
                                            const colores = esConceptual ? COLOR_CONCEPTUAL(cal.calificacion_conceptual) : COLOR_NOTA(cal.calificacion);
                                            const valorMostrado = esConceptual ? (cal.calificacion_conceptual ?? '—') : (cal.calificacion != null ? Number(cal.calificacion).toFixed(1) : '—');
                                            return (
                                                <tr key={i} style={{ borderBottom: '1px solid #f3f4f6' }}>
                                                    <td style={{ padding: '0.875rem 1.25rem', color: '#1f2937', fontWeight: '500' }}>{cal.materia?.nombre ?? '—'}</td>
                                                    <td style={{ padding: '0.875rem 1.25rem', textAlign: 'center' }}>
                                                        <span style={{ display: 'inline-block', padding: '0.35rem 0.75rem', borderRadius: '0.375rem', backgroundColor: colores.bg, color: colores.text, fontWeight: '700', fontSize: esConceptual ? '0.875rem' : '1.125rem', minWidth: '48px' }}>
                                                            {valorMostrado}
                                                        </span>
                                                    </td>
                                                    <td style={{ padding: '0.875rem 1.25rem', color: '#6b7280', fontStyle: cal.observaciones ? 'normal' : 'italic' }}>
                                                        {cal.observaciones ?? 'Sin observaciones'}
                                                    </td>
                                                </tr>
                                            );
                                        })}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    );
                })}
            </main>
        </div>
    );
}
