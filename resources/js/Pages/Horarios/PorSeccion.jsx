import { Link, router, usePage } from '@inertiajs/react';
import Layout from '../../Components/Layout';

export default function PorSeccion() {
    const { seccion, clases, dias } = usePage().props;

    const eliminar = (id) => {
        if (confirm('¿Eliminar esta clase del horario?')) {
            router.delete(`/horarios/${id}`);
        }
    };

    const porDia = (clave) => clases
        .filter(c => c.dia_semana === clave)
        .sort((a, b) => a.hora_inicio.localeCompare(b.hora_inicio));

    const hhmm = (t) => t?.slice(0, 5);

    return (
        <Layout titulo={`Horario ${seccion.grado}° ${seccion.division?.toUpperCase()}`} volver="/horarios">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
                <div>
                    <h2 style={{ margin: 0, fontSize: '1.25rem', fontWeight: '700', color: '#1f2937' }}>
                        {seccion.grado}° {seccion.division?.toUpperCase()} — Horario semanal
                    </h2>
                    <p style={{ margin: '0.25rem 0 0', fontSize: '0.8125rem', color: '#6b7280' }}>
                        Ciclo lectivo {seccion.ciclo_lectivo?.anio}
                    </p>
                </div>
                <Link href={`/horarios/crear?seccion_id=${seccion.id}`} style={{ backgroundColor: '#2563eb', color: 'white', padding: '0.5rem 1.25rem', borderRadius: '0.5rem', textDecoration: 'none', fontWeight: '600', fontSize: '0.875rem' }}>
                    + Agregar clase
                </Link>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, minmax(0, 1fr))', gap: '1rem' }}>
                {Object.entries(dias).map(([clave, label]) => (
                    <div key={clave} style={{ backgroundColor: 'white', borderRadius: '0.75rem', boxShadow: '0 1px 4px rgba(0,0,0,0.08)', overflow: 'hidden' }}>
                        <div style={{ backgroundColor: '#1f2937', color: 'white', padding: '0.625rem 0.875rem', fontWeight: '700', fontSize: '0.8125rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                            {label}
                        </div>
                        <div style={{ padding: '0.625rem', display: 'flex', flexDirection: 'column', gap: '0.5rem', minHeight: '140px' }}>
                            {porDia(clave).map(c => (
                                <div key={c.id} style={{ backgroundColor: '#eff6ff', border: '1px solid #dbeafe', borderRadius: '0.5rem', padding: '0.625rem' }}>
                                    <p style={{ margin: 0, fontSize: '0.75rem', fontWeight: '700', color: '#1e40af' }}>
                                        {hhmm(c.hora_inicio)} – {hhmm(c.hora_fin)}
                                    </p>
                                    <p style={{ margin: '0.25rem 0 0', fontSize: '0.8125rem', fontWeight: '600', color: '#111827' }}>
                                        {c.materia?.nombre}
                                    </p>
                                    <p style={{ margin: '0.125rem 0 0', fontSize: '0.75rem', color: '#6b7280' }}>
                                        {c.docente?.apellido}, {c.docente?.nombre}
                                    </p>
                                    {c.aula && (
                                        <p style={{ margin: '0.125rem 0 0', fontSize: '0.7rem', color: '#9ca3af' }}>📍 {c.aula}</p>
                                    )}
                                    <div style={{ display: 'flex', gap: '0.375rem', marginTop: '0.5rem' }}>
                                        <Link href={`/horarios/${c.id}/editar`} style={{ backgroundColor: '#dcfce7', color: '#166534', padding: '0.2rem 0.5rem', borderRadius: '0.25rem', textDecoration: 'none', fontSize: '0.7rem', fontWeight: '500' }}>Editar</Link>
                                        <button onClick={() => eliminar(c.id)} style={{ backgroundColor: '#fee2e2', color: '#dc2626', padding: '0.2rem 0.5rem', borderRadius: '0.25rem', border: 'none', cursor: 'pointer', fontSize: '0.7rem', fontWeight: '500' }}>Eliminar</button>
                                    </div>
                                </div>
                            ))}
                            {porDia(clave).length === 0 && (
                                <p style={{ margin: 0, fontSize: '0.75rem', color: '#d1d5db', textAlign: 'center', padding: '1rem 0' }}>Sin clases</p>
                            )}
                        </div>
                    </div>
                ))}
            </div>
        </Layout>
    );
}
