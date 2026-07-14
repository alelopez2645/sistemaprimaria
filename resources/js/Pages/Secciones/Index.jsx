import { Link, router, usePage } from '@inertiajs/react';
import Layout from '../../Components/Layout';

export default function Index() {
    const { secciones } = usePage().props;

    const eliminar = (id) => {
        if (confirm('Eliminar esta sección? Solo es posible si no tiene alumnos inscriptos.')) {
            router.delete(`/secciones/${id}`);
        }
    };

    const th = { padding: '0.625rem 0.875rem', textAlign: 'left', fontSize: '0.75rem', fontWeight: '700', color: '#6b7280', textTransform: 'uppercase', letterSpacing: '0.05em', backgroundColor: '#f9fafb', borderBottom: '1px solid #e5e7eb' };
    const td = { padding: '0.75rem 0.875rem', fontSize: '0.875rem', borderBottom: '1px solid #f3f4f6' };

    const turnos = { manana: '☀️ Mañana', tarde: '🌤 Tarde', vespertino: '🌙 Vespertino' };

    return (
        <Layout titulo="Secciones">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
                <h2 style={{ margin: 0, fontSize: '1.25rem', fontWeight: '700', color: '#1f2937' }}>Secciones / Grados</h2>
                <Link href="/secciones/create" style={{ backgroundColor: '#2563eb', color: 'white', padding: '0.5rem 1.25rem', borderRadius: '0.5rem', textDecoration: 'none', fontWeight: '600', fontSize: '0.875rem' }}>
                    + Nueva Sección
                </Link>
            </div>

            <div style={{ backgroundColor: 'white', borderRadius: '0.75rem', boxShadow: '0 1px 4px rgba(0,0,0,0.08)', overflow: 'hidden' }}>
                <div style={{ overflowX: 'auto' }}>
                    <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                        <thead>
                            <tr>
                                {['Sección', 'Turno', 'Ciclo', 'Docente Titular', 'Capacidad', 'Inscriptos', 'Acciones'].map(h =>
                                    <th key={h} style={th}>{h}</th>
                                )}
                            </tr>
                        </thead>
                        <tbody>
                            {secciones.data.map(s => (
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
                                    <td style={td}>
                                        {s.docente_titular
                                            ? `${s.docente_titular.apellido}, ${s.docente_titular.nombre}`
                                            : <span style={{ color: '#d1d5db' }}>Sin asignar</span>}
                                    </td>
                                    <td style={{ ...td, textAlign: 'center' }}>{s.capacidad || '—'}</td>
                                    <td style={{ ...td, textAlign: 'center' }}>
                                        <span style={{ backgroundColor: '#e0e7ff', color: '#3730a3', padding: '0.2rem 0.5rem', borderRadius: '0.25rem', fontWeight: '700', fontSize: '0.8rem' }}>
                                            {s.inscripciones_count ?? 0}
                                        </span>
                                    </td>
                                    <td style={td}>
                                        <div style={{ display: 'flex', gap: '0.375rem', flexWrap: 'wrap' }}>
                                            <Link href={`/secciones/${s.id}`} style={{ backgroundColor: '#e0e7ff', color: '#3730a3', padding: '0.25rem 0.5rem', borderRadius: '0.25rem', textDecoration: 'none', fontSize: '0.75rem', fontWeight: '500' }}>Ver</Link>
                                            <Link href={`/secciones/${s.id}/edit`} style={{ backgroundColor: '#dcfce7', color: '#166534', padding: '0.25rem 0.5rem', borderRadius: '0.25rem', textDecoration: 'none', fontSize: '0.75rem', fontWeight: '500' }}>Editar</Link>
                                            <Link href={`/asistencia-alumnos/crear?seccion_id=${s.id}`} style={{ backgroundColor: '#fef3c7', color: '#92400e', padding: '0.25rem 0.5rem', borderRadius: '0.25rem', textDecoration: 'none', fontSize: '0.75rem', fontWeight: '500' }}>Asistencia</Link>
                                            <Link href={`/calificaciones/create?seccion_id=${s.id}`} style={{ backgroundColor: '#ede9fe', color: '#5b21b6', padding: '0.25rem 0.5rem', borderRadius: '0.25rem', textDecoration: 'none', fontSize: '0.75rem', fontWeight: '500' }}>Calificaciones</Link>
                                            <Link href={`/inscripciones/create?seccion_id=${s.id}`} style={{ backgroundColor: '#cffafe', color: '#155e75', padding: '0.25rem 0.5rem', borderRadius: '0.25rem', textDecoration: 'none', fontSize: '0.75rem', fontWeight: '500' }}>Inscribir</Link>
                                            <button onClick={() => eliminar(s.id)} style={{ backgroundColor: '#fee2e2', color: '#dc2626', padding: '0.25rem 0.5rem', borderRadius: '0.25rem', border: 'none', cursor: 'pointer', fontSize: '0.75rem', fontWeight: '500' }}>Eliminar</button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
                {secciones.data.length === 0 && (
                    <div style={{ padding: '3rem', textAlign: 'center', color: '#9ca3af' }}>
                        <p style={{ fontSize: '2rem', margin: '0 0 0.5rem' }}>🏫</p>
                        <p style={{ margin: '0 0 1rem' }}>No hay secciones creadas.</p>
                        <Link href="/secciones/create" style={{ backgroundColor: '#2563eb', color: 'white', padding: '0.5rem 1.25rem', borderRadius: '0.5rem', textDecoration: 'none', fontWeight: '600' }}>Crear primera sección</Link>
                    </div>
                )}
                <div style={{ padding: '0.875rem 1rem', borderTop: '1px solid #e5e7eb', fontSize: '0.75rem', color: '#9ca3af', textAlign: 'right' }}>
                    {secciones.total} secciones
                </div>
            </div>
        </Layout>
    );
}