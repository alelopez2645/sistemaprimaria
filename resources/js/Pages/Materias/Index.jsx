import { Link, router, usePage } from '@inertiajs/react';
import Layout from '../../Components/Layout';

export default function Index() {
    const { materias } = usePage().props;

    const eliminar = (id) => {
        if (confirm('Eliminar esta materia? Solo es posible si no tiene calificaciones asociadas.')) {
            router.delete(`/materias/${id}`);
        }
    };

    const th = { padding: '0.625rem 0.875rem', textAlign: 'left', fontSize: '0.75rem', fontWeight: '700', color: '#6b7280', textTransform: 'uppercase', letterSpacing: '0.05em', backgroundColor: '#f9fafb', borderBottom: '1px solid #e5e7eb' };
    const td = { padding: '0.75rem 0.875rem', fontSize: '0.875rem', borderBottom: '1px solid #f3f4f6' };

    return (
        <Layout titulo="Materias">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
                <h2 style={{ margin: 0, fontSize: '1.25rem', fontWeight: '700', color: '#1f2937' }}>Materias</h2>
                <Link href="/materias/create" style={{ backgroundColor: '#2563eb', color: 'white', padding: '0.5rem 1.25rem', borderRadius: '0.5rem', textDecoration: 'none', fontWeight: '600', fontSize: '0.875rem' }}>
                    + Nueva Materia
                </Link>
            </div>

            <div style={{ backgroundColor: 'white', borderRadius: '0.75rem', boxShadow: '0 1px 4px rgba(0,0,0,0.08)', overflow: 'hidden' }}>
                <div style={{ overflowX: 'auto' }}>
                    <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                        <thead>
                            <tr>
                                {['Nombre', 'Horas semanales', 'Obligatoria', 'Calificaciones', 'Acciones'].map(h =>
                                    <th key={h} style={th}>{h}</th>
                                )}
                            </tr>
                        </thead>
                        <tbody>
                            {materias.data.map(m => (
                                <tr key={m.id}
                                    onMouseEnter={e => e.currentTarget.style.backgroundColor = '#f9fafb'}
                                    onMouseLeave={e => e.currentTarget.style.backgroundColor = 'transparent'}>
                                    <td style={{ ...td, fontWeight: '600', color: '#111827' }}>{m.nombre}</td>
                                    <td style={{ ...td, textAlign: 'center', color: '#6b7280' }}>{m.horas_semanales ?? '—'}</td>
                                    <td style={{ ...td, textAlign: 'center' }}>
                                        <span style={{ backgroundColor: m.es_obligatoria ? '#dcfce7' : '#f3f4f6', color: m.es_obligatoria ? '#166534' : '#6b7280', padding: '0.2rem 0.625rem', borderRadius: '9999px', fontSize: '0.75rem', fontWeight: '600' }}>
                                            {m.es_obligatoria ? 'Sí' : 'No'}
                                        </span>
                                    </td>
                                    <td style={{ ...td, textAlign: 'center' }}>
                                        <span style={{ backgroundColor: '#e0e7ff', color: '#3730a3', padding: '0.2rem 0.5rem', borderRadius: '0.25rem', fontWeight: '700', fontSize: '0.8rem' }}>
                                            {m.calificaciones_count ?? 0}
                                        </span>
                                    </td>
                                    <td style={td}>
                                        <div style={{ display: 'flex', gap: '0.375rem' }}>
                                            <Link href={`/materias/${m.id}/edit`} style={{ backgroundColor: '#dcfce7', color: '#166534', padding: '0.25rem 0.5rem', borderRadius: '0.25rem', textDecoration: 'none', fontSize: '0.75rem', fontWeight: '500' }}>Editar</Link>
                                            <button onClick={() => eliminar(m.id)} style={{ backgroundColor: '#fee2e2', color: '#dc2626', padding: '0.25rem 0.5rem', borderRadius: '0.25rem', border: 'none', cursor: 'pointer', fontSize: '0.75rem', fontWeight: '500' }}>Eliminar</button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
                {materias.data.length === 0 && (
                    <div style={{ padding: '3rem', textAlign: 'center', color: '#9ca3af' }}>
                        <p style={{ fontSize: '2rem', margin: '0 0 0.5rem' }}>📚</p>
                        <p style={{ margin: '0 0 1rem' }}>No hay materias creadas.</p>
                        <Link href="/materias/create" style={{ backgroundColor: '#2563eb', color: 'white', padding: '0.5rem 1.25rem', borderRadius: '0.5rem', textDecoration: 'none', fontWeight: '600' }}>Crear primera materia</Link>
                    </div>
                )}
                <div style={{ padding: '0.875rem 1rem', borderTop: '1px solid #e5e7eb', fontSize: '0.75rem', color: '#9ca3af', textAlign: 'right' }}>
                    {materias.total} materias
                </div>
            </div>
        </Layout>
    );
}
