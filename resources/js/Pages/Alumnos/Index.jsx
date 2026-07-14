import { Link, router, usePage } from '@inertiajs/react';
import Layout from '../../Components/Layout';

export default function Index() {
    const { alumnos } = usePage().props;

    const eliminar = (id) => { if (confirm('Eliminar este alumno?')) router.delete(`/alumnos/${id}`); };

    const th = { padding: '0.625rem 0.875rem', textAlign: 'left', fontSize: '0.75rem', fontWeight: '700', color: '#6b7280', textTransform: 'uppercase', letterSpacing: '0.05em', backgroundColor: '#f9fafb', borderBottom: '1px solid #e5e7eb' };
    const td = { padding: '0.75rem 0.875rem', fontSize: '0.875rem', borderBottom: '1px solid #f3f4f6' };

    return (
        <Layout titulo="Alumnos">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
                <h2 style={{ margin: 0, fontSize: '1.25rem', fontWeight: '700', color: '#1f2937' }}>Alumnos</h2>
                <Link href="/alumnos/create" style={{ backgroundColor: '#2563eb', color: 'white', padding: '0.5rem 1.25rem', borderRadius: '0.5rem', textDecoration: 'none', fontWeight: '600', fontSize: '0.875rem' }}>+ Nuevo Alumno</Link>
            </div>

            <div style={{ backgroundColor: 'white', borderRadius: '0.75rem', boxShadow: '0 1px 4px rgba(0,0,0,0.08)', overflow: 'hidden' }}>
                <div style={{ overflowX: 'auto' }}>
                    <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                        <thead>
                            <tr>
                                {['Legajo', 'Alumno', 'DNI', 'Seccion', 'Tutores', 'Estado', 'Acciones'].map(h => <th key={h} style={th}>{h}</th>)}
                            </tr>
                        </thead>
                        <tbody>
                            {alumnos.data.map(a => {
                                const inscripcion = a.inscripciones?.find(i => i.estado === 'activa');
                                const tutorPpal   = a.tutores?.find(t => t.pivot?.es_responsable_principal);
                                return (
                                    <tr key={a.id}
                                        onMouseEnter={e => e.currentTarget.style.backgroundColor = '#f9fafb'}
                                        onMouseLeave={e => e.currentTarget.style.backgroundColor = 'transparent'}>
                                        <td style={td}><code style={{ fontSize: '0.75rem', backgroundColor: '#f3f4f6', padding: '0.125rem 0.375rem', borderRadius: '0.25rem' }}>{a.legajo}</code></td>
                                        <td style={{ ...td, fontWeight: '600', color: '#111827' }}>{a.apellido}, {a.nombre}</td>
                                        <td style={{ ...td, color: '#6b7280' }}>{a.dni}</td>
                                        <td style={td}>
                                            {inscripcion
                                                ? <span style={{ backgroundColor: '#dbeafe', color: '#1e40af', padding: '0.2rem 0.5rem', borderRadius: '0.25rem', fontSize: '0.75rem', fontWeight: '600' }}>
                                                    {inscripcion.seccion?.grado}° {inscripcion.seccion?.division} — {inscripcion.seccion?.turno}
                                                  </span>
                                                : <span style={{ color: '#d1d5db', fontSize: '0.75rem' }}>Sin inscripcion</span>}
                                        </td>
                                        <td style={{ ...td, color: '#6b7280', fontSize: '0.8125rem' }}>
                                            {tutorPpal ? `${tutorPpal.apellido}, ${tutorPpal.nombre}` : '—'}
                                        </td>
                                        <td style={td}>
                                            <span style={{ backgroundColor: a.activo ? '#dcfce7' : '#fee2e2', color: a.activo ? '#166534' : '#991b1b', padding: '0.2rem 0.5rem', borderRadius: '9999px', fontSize: '0.75rem', fontWeight: '600' }}>
                                                {a.activo ? 'Activo' : 'Inactivo'}
                                            </span>
                                        </td>
                                        <td style={td}>
                                            <div style={{ display: 'flex', gap: '0.375rem' }}>
                                                <Link href={`/alumnos/${a.id}`}       style={{ backgroundColor: '#e0e7ff', color: '#3730a3', padding: '0.25rem 0.5rem', borderRadius: '0.25rem', textDecoration: 'none', fontSize: '0.75rem', fontWeight: '500' }}>Ver</Link>
                                                <Link href={`/alumnos/${a.id}/edit`} style={{ backgroundColor: '#dcfce7', color: '#166534', padding: '0.25rem 0.5rem', borderRadius: '0.25rem', textDecoration: 'none', fontSize: '0.75rem', fontWeight: '500' }}>Editar</Link>
                                                <button onClick={() => eliminar(a.id)} style={{ backgroundColor: '#fee2e2', color: '#dc2626', padding: '0.25rem 0.5rem', borderRadius: '0.25rem', border: 'none', cursor: 'pointer', fontSize: '0.75rem', fontWeight: '500' }}>Eliminar</button>
                                            </div>
                                        </td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                </div>
                {alumnos.data.length === 0 && (
                    <div style={{ padding: '3rem', textAlign: 'center', color: '#9ca3af' }}>
                        <p style={{ fontSize: '2rem', margin: '0 0 0.5rem' }}>🎒</p>
                        <p style={{ margin: '0 0 1rem' }}>No hay alumnos registrados.</p>
                        <Link href="/alumnos/create" style={{ backgroundColor: '#2563eb', color: 'white', padding: '0.5rem 1.25rem', borderRadius: '0.5rem', textDecoration: 'none', fontWeight: '600' }}>Agregar alumno</Link>
                    </div>
                )}
                <div style={{ padding: '0.875rem 1rem', borderTop: '1px solid #e5e7eb', fontSize: '0.75rem', color: '#9ca3af', textAlign: 'right' }}>{alumnos.to} de {alumnos.total} alumnos</div>
            </div>
        </Layout>
    );
}
