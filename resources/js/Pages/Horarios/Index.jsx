import { Link, usePage } from '@inertiajs/react';
import Layout from '../../Components/Layout';

export default function Index() {
    const { secciones } = usePage().props;

    const th = { padding: '0.625rem 0.875rem', textAlign: 'left', fontSize: '0.75rem', fontWeight: '700', color: '#6b7280', textTransform: 'uppercase', letterSpacing: '0.05em', backgroundColor: '#f9fafb', borderBottom: '1px solid #e5e7eb' };
    const td = { padding: '0.75rem 0.875rem', fontSize: '0.875rem', borderBottom: '1px solid #f3f4f6' };

    const turnos = { 'mañana': '☀️ Mañana', manana: '☀️ Mañana', tarde: '🌤 Tarde', vespertino: '🌙 Vespertino' };

    return (
        <Layout titulo="Horarios">
            <h2 style={{ margin: '0 0 1.5rem', fontSize: '1.25rem', fontWeight: '700', color: '#1f2937' }}>Horarios por sección</h2>

            <div style={{ backgroundColor: 'white', borderRadius: '0.75rem', boxShadow: '0 1px 4px rgba(0,0,0,0.08)', overflow: 'hidden' }}>
                <div style={{ overflowX: 'auto' }}>
                    <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                        <thead>
                            <tr>
                                {['Sección', 'Turno', 'Ciclo', 'Alumnos', 'Acciones'].map(h =>
                                    <th key={h} style={th}>{h}</th>
                                )}
                            </tr>
                        </thead>
                        <tbody>
                            {secciones.map(s => (
                                <tr key={s.id}
                                    onMouseEnter={e => e.currentTarget.style.backgroundColor = '#f9fafb'}
                                    onMouseLeave={e => e.currentTarget.style.backgroundColor = 'transparent'}>
                                    <td style={td}>
                                        <span style={{ backgroundColor: '#dbeafe', color: '#1e40af', padding: '0.25rem 0.75rem', borderRadius: '0.375rem', fontWeight: '700', fontSize: '0.9375rem' }}>
                                            {s.grado}° {s.division?.toUpperCase()}
                                        </span>
                                    </td>
                                    <td style={td}>{turnos[s.turno] || s.turno}</td>
                                    <td style={{ ...td, color: '#6b7280' }}>{s.ciclo_lectivo?.anio}</td>
                                    <td style={{ ...td, textAlign: 'center' }}>{s.inscripciones_count ?? 0}</td>
                                    <td style={td}>
                                        <Link href={`/horarios/seccion/${s.id}`} style={{ backgroundColor: '#2563eb', color: 'white', padding: '0.3rem 0.75rem', borderRadius: '0.375rem', textDecoration: 'none', fontSize: '0.75rem', fontWeight: '600' }}>
                                            Ver horario
                                        </Link>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
                {secciones.length === 0 && (
                    <div style={{ padding: '3rem', textAlign: 'center', color: '#9ca3af' }}>
                        <p style={{ fontSize: '2rem', margin: '0 0 0.5rem' }}>⏰</p>
                        <p style={{ margin: 0 }}>No hay secciones creadas todavía.</p>
                    </div>
                )}
            </div>
        </Layout>
    );
}
