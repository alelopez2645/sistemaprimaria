import { Link, router, usePage } from '@inertiajs/react';
import Layout from '../../Components/Layout';
import { PERIODOS } from '../../constants/periodos';

export default function Index() {
    const { boletines } = usePage().props;

    const th = { padding: '0.625rem 0.875rem', textAlign: 'left', fontSize: '0.75rem', fontWeight: '700', color: '#6b7280', textTransform: 'uppercase', letterSpacing: '0.05em', backgroundColor: '#f9fafb', borderBottom: '1px solid #e5e7eb' };
    const td = { padding: '0.75rem 0.875rem', fontSize: '0.8125rem', borderBottom: '1px solid #f3f4f6' };

    return (
        <Layout titulo="Boletines">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
                <h2 style={{ margin: 0, fontSize: '1.25rem', fontWeight: '700', color: '#1f2937' }}>Boletines</h2>
                <Link href="/boletines/create" style={{ backgroundColor: '#2563eb', color: 'white', padding: '0.5rem 1.25rem', borderRadius: '0.5rem', textDecoration: 'none', fontWeight: '600', fontSize: '0.875rem' }}>
                    + Generar Boletines
                </Link>
            </div>

            <div style={{ backgroundColor: 'white', borderRadius: '0.75rem', boxShadow: '0 1px 4px rgba(0,0,0,0.08)', overflow: 'hidden' }}>
                <div style={{ overflowX: 'auto' }}>
                    <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                        <thead>
                            <tr>
                                {['Alumno', 'Seccion', 'Periodo', 'Promedio', 'Conducta', 'Condicion', 'Generado', 'PDF'].map(h => <th key={h} style={th}>{h}</th>)}
                            </tr>
                        </thead>
                        <tbody>
                            {boletines.data.map(b => {
                                const prom = b.promedio_general ? parseFloat(b.promedio_general) : null;
                                const colProm = prom === null ? {} : prom >= 7 ? { color: '#166534' } : prom >= 5 ? { color: '#92400e' } : { color: '#991b1b' };
                                return (
                                    <tr key={b.id}
                                        onMouseEnter={e => e.currentTarget.style.backgroundColor = '#f9fafb'}
                                        onMouseLeave={e => e.currentTarget.style.backgroundColor = 'transparent'}>
                                        <td style={{ ...td, fontWeight: '600', color: '#111827' }}>
                                            <Link href={`/alumnos/${b.alumno_id}`} style={{ textDecoration: 'none', color: 'inherit' }}>
                                                {b.alumno?.apellido}, {b.alumno?.nombre}
                                            </Link>
                                        </td>
                                        <td style={td}>
                                            <span style={{ backgroundColor: '#e0e7ff', color: '#3730a3', padding: '0.2rem 0.5rem', borderRadius: '0.25rem', fontSize: '0.75rem', fontWeight: '600' }}>
                                                {b.seccion?.grado}° {b.seccion?.division}
                                            </span>
                                        </td>
                                        <td style={td}>{PERIODOS[b.periodo] || b.periodo}</td>
                                        <td style={{ ...td, fontWeight: '800', fontSize: '1rem', ...colProm }}>
                                            {prom !== null ? prom.toFixed(1) : '—'}
                                        </td>
                                        <td style={td}>{b.conducta || '—'}</td>
                                        <td style={td}>
                                            <span style={{
                                                backgroundColor: b.aprobado ? '#dcfce7' : '#fee2e2',
                                                color: b.aprobado ? '#166534' : '#991b1b',
                                                padding: '0.2rem 0.625rem', borderRadius: '9999px', fontSize: '0.75rem', fontWeight: '700'
                                            }}>
                                                {b.aprobado ? 'Promovido' : 'Regular'}
                                            </span>
                                        </td>
                                        <td style={{ ...td, color: '#9ca3af', fontSize: '0.75rem' }}>
                                            {new Date(b.fecha_generacion || b.created_at).toLocaleDateString('es-AR')}
                                        </td>
                                        <td style={td}>
                                            <a href={`/boletines/${b.id}/pdf`} target="_blank"
                                                style={{ backgroundColor: '#f3e8ff', color: '#6b21a8', padding: '0.25rem 0.625rem', borderRadius: '0.25rem', textDecoration: 'none', fontSize: '0.75rem', fontWeight: '600' }}>
                                                Descargar PDF
                                            </a>
                                        </td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                </div>
                {boletines.data.length === 0 && (
                    <div style={{ padding: '3rem', textAlign: 'center', color: '#9ca3af' }}>
                        <p style={{ fontSize: '2rem', margin: '0 0 0.5rem' }}>📊</p>
                        <p style={{ margin: '0 0 1rem' }}>No hay boletines generados.</p>
                        <Link href="/boletines/create" style={{ backgroundColor: '#2563eb', color: 'white', padding: '0.5rem 1.25rem', borderRadius: '0.5rem', textDecoration: 'none', fontWeight: '600' }}>Generar boletines</Link>
                    </div>
                )}
                <div style={{ padding: '0.875rem 1rem', borderTop: '1px solid #e5e7eb', fontSize: '0.75rem', color: '#9ca3af', textAlign: 'right' }}>{boletines.total} boletines</div>
            </div>
        </Layout>
    );
}
