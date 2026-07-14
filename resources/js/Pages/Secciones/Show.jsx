import { Link, usePage } from '@inertiajs/react';
import Layout from '../../Components/Layout';

export default function Show() {
    const { seccion } = usePage().props;

    const turnos = { 'mañana': '☀️ Mañana', manana: '☀️ Mañana', tarde: '🌤 Tarde', vespertino: '🌙 Vespertino' };
    const estadoInsc = {
        activa:      { bg: '#dcfce7', color: '#166534', label: 'Activa' },
        baja:        { bg: '#fee2e2', color: '#991b1b', label: 'Baja' },
        trasladada:  { bg: '#fef3c7', color: '#92400e', label: 'Trasladada' },
    };

    const th = { padding: '0.625rem 0.875rem', textAlign: 'left', fontSize: '0.75rem', fontWeight: '700', color: '#6b7280', textTransform: 'uppercase', letterSpacing: '0.05em', backgroundColor: '#f9fafb', borderBottom: '1px solid #e5e7eb' };
    const td = { padding: '0.75rem 0.875rem', fontSize: '0.875rem', borderBottom: '1px solid #f3f4f6' };

    const inscripciones = seccion.inscripciones || [];
    const activas = inscripciones.filter(i => i.estado === 'activa');

    const campo = (label, valor) => (
        <div>
            <p style={{ margin: 0, fontSize: '0.7rem', fontWeight: '700', color: '#9ca3af', textTransform: 'uppercase', letterSpacing: '0.05em' }}>{label}</p>
            <p style={{ margin: '0.25rem 0 0', fontSize: '0.9375rem', color: '#111827', fontWeight: '500' }}>{valor}</p>
        </div>
    );

    return (
        <Layout titulo={`${seccion.grado}° ${seccion.division?.toUpperCase()}`} volver="/secciones">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                    <span style={{ backgroundColor: '#dbeafe', color: '#1e40af', padding: '0.375rem 1rem', borderRadius: '0.5rem', fontWeight: '700', fontSize: '1.125rem' }}>
                        {seccion.grado}° {seccion.division?.toUpperCase()}
                    </span>
                    <span style={{ fontSize: '0.875rem', color: '#6b7280' }}>{turnos[seccion.turno] || seccion.turno}</span>
                </div>
                <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                    <Link href={`/horarios/seccion/${seccion.id}`} style={{ backgroundColor: '#ede9fe', color: '#5b21b6', padding: '0.5rem 1.25rem', borderRadius: '0.5rem', textDecoration: 'none', fontWeight: '600', fontSize: '0.875rem' }}>
                        ⏰ Ver horario
                    </Link>
                    <Link href={`/asistencia-alumnos/crear?seccion_id=${seccion.id}`} style={{ backgroundColor: '#fef3c7', color: '#92400e', padding: '0.5rem 1.25rem', borderRadius: '0.5rem', textDecoration: 'none', fontWeight: '600', fontSize: '0.875rem' }}>
                        📋 Asistencia
                    </Link>
                    <Link href={`/calificaciones/create?seccion_id=${seccion.id}`} style={{ backgroundColor: '#ede9fe', color: '#5b21b6', padding: '0.5rem 1.25rem', borderRadius: '0.5rem', textDecoration: 'none', fontWeight: '600', fontSize: '0.875rem' }}>
                        📝 Calificaciones
                    </Link>
                    <Link href={`/inscripciones/create?seccion_id=${seccion.id}`} style={{ backgroundColor: '#cffafe', color: '#155e75', padding: '0.5rem 1.25rem', borderRadius: '0.5rem', textDecoration: 'none', fontWeight: '600', fontSize: '0.875rem' }}>
                        ➕ Inscribir
                    </Link>
                    <Link href={`/secciones/${seccion.id}/edit`} style={{ backgroundColor: '#dcfce7', color: '#166534', padding: '0.5rem 1.25rem', borderRadius: '0.5rem', textDecoration: 'none', fontWeight: '600', fontSize: '0.875rem' }}>
                        ✏️ Editar
                    </Link>
                </div>
            </div>

            <div style={{ backgroundColor: 'white', borderRadius: '0.75rem', boxShadow: '0 1px 4px rgba(0,0,0,0.08)', padding: '1.5rem', marginBottom: '1.5rem' }}>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: '1.25rem' }}>
                    {campo('Ciclo lectivo', seccion.ciclo_lectivo?.anio ?? '—')}
                    {campo('Docente titular', seccion.docente_titular ? `${seccion.docente_titular.apellido}, ${seccion.docente_titular.nombre}` : 'Sin asignar')}
                    {campo('Capacidad', seccion.capacidad ?? '—')}
                    {campo('Inscriptos activos', `${activas.length} / ${seccion.capacidad ?? '—'}`)}
                </div>
            </div>

            <div style={{ backgroundColor: 'white', borderRadius: '0.75rem', boxShadow: '0 1px 4px rgba(0,0,0,0.08)', overflow: 'hidden' }}>
                <div style={{ padding: '1rem 1.25rem', borderBottom: '1px solid #f3f4f6' }}>
                    <h3 style={{ margin: 0, fontSize: '1rem', fontWeight: '700', color: '#1f2937' }}>Alumnos inscriptos</h3>
                </div>
                <div style={{ overflowX: 'auto' }}>
                    <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                        <thead>
                            <tr>
                                {['Legajo', 'Apellido y Nombre', 'DNI', 'Fecha inscripción', 'Estado'].map(h =>
                                    <th key={h} style={th}>{h}</th>
                                )}
                            </tr>
                        </thead>
                        <tbody>
                            {inscripciones.map(i => {
                                const e = estadoInsc[i.estado] || { bg: '#f3f4f6', color: '#6b7280', label: i.estado };
                                return (
                                    <tr key={i.id}>
                                        <td style={td}>{i.alumno?.legajo ?? '—'}</td>
                                        <td style={td}>{i.alumno?.apellido}, {i.alumno?.nombre}</td>
                                        <td style={td}>{i.alumno?.dni ?? '—'}</td>
                                        <td style={{ ...td, color: '#6b7280' }}>{i.fecha_inscripcion?.slice(0, 10) ?? '—'}</td>
                                        <td style={td}>
                                            <span style={{ backgroundColor: e.bg, color: e.color, padding: '0.2rem 0.6rem', borderRadius: '0.375rem', fontSize: '0.75rem', fontWeight: '600' }}>
                                                {e.label}
                                            </span>
                                        </td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                </div>
                {inscripciones.length === 0 && (
                    <div style={{ padding: '2.5rem', textAlign: 'center', color: '#9ca3af' }}>
                        <p style={{ margin: 0 }}>Todavía no hay alumnos inscriptos en esta sección.</p>
                    </div>
                )}
            </div>
        </Layout>
    );
}