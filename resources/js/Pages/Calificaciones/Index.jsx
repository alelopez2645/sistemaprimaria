import { Link, router, usePage } from '@inertiajs/react';
import Layout from '../../Components/Layout';
import { PERIODOS } from '../../constants/periodos';

export default function Index() {
    const { calificaciones, periodos } = usePage().props;

    const colNota = (n) => {
        if (n === null || n === undefined) return {};
        if (n >= 7) return { backgroundColor: '#dcfce7', color: '#166534' };
        if (n >= 5) return { backgroundColor: '#fef3c7', color: '#92400e' };
        return { backgroundColor: '#fee2e2', color: '#991b1b' };
    };

    const eliminar = (id) => { if (confirm('Eliminar esta calificacion?')) router.delete(`/calificaciones/${id}`); };

    const th = { padding: '0.625rem 0.875rem', textAlign: 'left', fontSize: '0.75rem', fontWeight: '700', color: '#6b7280', textTransform: 'uppercase', letterSpacing: '0.05em', backgroundColor: '#f9fafb', borderBottom: '1px solid #e5e7eb' };
    const td = { padding: '0.75rem 0.875rem', fontSize: '0.8125rem', borderBottom: '1px solid #f3f4f6' };

    return (
        <Layout titulo="Calificaciones">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
                <h2 style={{ margin: 0, fontSize: '1.25rem', fontWeight: '700', color: '#1f2937' }}>Calificaciones</h2>
                <div style={{ display: 'flex', gap: '0.75rem' }}>
                    <a href="/reportes/calificaciones/exportar-pdf" target="_blank"
                        style={{ backgroundColor: '#fee2e2', color: '#dc2626', padding: '0.5rem 1rem', borderRadius: '0.5rem', textDecoration: 'none', fontWeight: '600', fontSize: '0.8125rem' }}>
                        Exportar PDF
                    </a>
                    <a href="/reportes/calificaciones/exportar-excel" target="_blank"
                        style={{ backgroundColor: '#dcfce7', color: '#16a34a', padding: '0.5rem 1rem', borderRadius: '0.5rem', textDecoration: 'none', fontWeight: '600', fontSize: '0.8125rem' }}>
                        Exportar Excel
                    </a>
                    <Link href="/calificaciones/create" style={{ backgroundColor: '#2563eb', color: 'white', padding: '0.5rem 1.25rem', borderRadius: '0.5rem', textDecoration: 'none', fontWeight: '600', fontSize: '0.875rem' }}>
                        + Registrar
                    </Link>
                </div>
            </div>

            <div style={{ backgroundColor: '#eff6ff', border: '1px solid #bfdbfe', borderRadius: '0.5rem', padding: '0.75rem 1rem', marginBottom: '1rem', fontSize: '0.8125rem', color: '#1e40af' }}>
                ℹ️ La <strong>Calificación Definitiva</strong> se calcula automáticamente a partir de Nota Final / Instancias de
                Acompañamiento — no se puede editar ni eliminar manualmente.
            </div>

            <div style={{ backgroundColor: 'white', borderRadius: '0.75rem', boxShadow: '0 1px 4px rgba(0,0,0,0.08)', overflow: 'hidden' }}>
                <div style={{ overflowX: 'auto' }}>
                    <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                        <thead>
                            <tr>
                                {['Alumno', 'Materia', 'Seccion', 'Periodo', 'Nota', 'Registrada por', 'Acciones'].map(h => <th key={h} style={th}>{h}</th>)}
                            </tr>
                        </thead>
                        <tbody>
                            {calificaciones.data.map(c => {
                                const valor = c.escala === 'numerica' ? c.calificacion : c.calificacion_conceptual;
                                const numVal = c.escala === 'numerica' ? parseFloat(c.calificacion) : null;
                                const esDefinitiva = c.periodo === 'definitiva';
                                return (
                                    <tr key={c.id}
                                        style={esDefinitiva ? { backgroundColor: '#f5f3ff' } : undefined}
                                        onMouseEnter={e => { if (!esDefinitiva) e.currentTarget.style.backgroundColor = '#f9fafb'; }}
                                        onMouseLeave={e => { e.currentTarget.style.backgroundColor = esDefinitiva ? '#f5f3ff' : 'transparent'; }}>
                                        <td style={{ ...td, fontWeight: '500', color: '#111827' }}>
                                            <Link href={`/alumnos/${c.alumno_id}`} style={{ textDecoration: 'none', color: 'inherit' }}>
                                                {c.alumno?.apellido}, {c.alumno?.nombre}
                                            </Link>
                                        </td>
                                        <td style={td}>{c.materia?.nombre}</td>
                                        <td style={td}>
                                            {c.seccion && (
                                                <span style={{ backgroundColor: '#e0e7ff', color: '#3730a3', padding: '0.2rem 0.5rem', borderRadius: '0.25rem', fontSize: '0.75rem', fontWeight: '600' }}>
                                                    {c.seccion.grado}° {c.seccion.division}
                                                </span>
                                            )}
                                        </td>
                                        <td style={td}>
                                            {esDefinitiva ? (
                                                <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.25rem', backgroundColor: '#ede9fe', color: '#5b21b6', padding: '0.2rem 0.5rem', borderRadius: '0.25rem', fontSize: '0.75rem', fontWeight: '700' }}>
                                                    🏁 {PERIODOS.definitiva}
                                                </span>
                                            ) : (PERIODOS[c.periodo] || c.periodo)}
                                        </td>
                                        <td style={td}>
                                            <span style={{ padding: '0.25rem 0.625rem', borderRadius: '0.375rem', fontWeight: '800', fontSize: '0.9375rem', ...colNota(numVal) }}>
                                                {valor ?? '—'}
                                            </span>
                                        </td>
                                        <td style={{ ...td, color: '#6b7280' }}>{esDefinitiva ? 'Sistema (automático)' : (c.registrado_por?.name || '—')}</td>
                                        <td style={td}>
                                            {esDefinitiva ? (
                                                <span style={{ color: '#9ca3af', fontSize: '0.75rem', fontStyle: 'italic' }}>Automática</span>
                                            ) : (
                                                <div style={{ display: 'flex', gap: '0.375rem' }}>
                                                    <Link href={`/calificaciones/${c.id}/edit`} style={{ backgroundColor: '#dcfce7', color: '#166534', padding: '0.25rem 0.5rem', borderRadius: '0.25rem', textDecoration: 'none', fontSize: '0.75rem', fontWeight: '500' }}>Editar</Link>
                                                    <button onClick={() => eliminar(c.id)} style={{ backgroundColor: '#fee2e2', color: '#dc2626', padding: '0.25rem 0.5rem', borderRadius: '0.25rem', border: 'none', cursor: 'pointer', fontSize: '0.75rem', fontWeight: '500' }}>Eliminar</button>
                                                </div>
                                            )}
                                        </td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                </div>
                {calificaciones.data.length === 0 && (
                    <div style={{ padding: '3rem', textAlign: 'center', color: '#9ca3af' }}>
                        <p style={{ fontSize: '2rem', margin: '0 0 0.5rem' }}>📝</p>
                        <p style={{ margin: '0 0 1rem' }}>No hay calificaciones registradas.</p>
                        <Link href="/calificaciones/create" style={{ backgroundColor: '#2563eb', color: 'white', padding: '0.5rem 1.25rem', borderRadius: '0.5rem', textDecoration: 'none', fontWeight: '600' }}>Registrar primera nota</Link>
                    </div>
                )}
                <div style={{ padding: '0.875rem 1rem', borderTop: '1px solid #e5e7eb', fontSize: '0.75rem', color: '#9ca3af', textAlign: 'right' }}>{calificaciones.to} de {calificaciones.total} registros</div>
            </div>
        </Layout>
    );
}
