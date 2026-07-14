import { usePage } from '@inertiajs/react';
import Layout from '../../Components/Layout';

export default function PorDocente() {
    const { docente, clases, dias } = usePage().props;

    const porDia = (clave) => clases
        .filter(c => c.dia_semana === clave)
        .sort((a, b) => a.hora_inicio.localeCompare(b.hora_inicio));

    const hhmm = (t) => t?.slice(0, 5);

    return (
        <Layout titulo={`Horario de ${docente.apellido}, ${docente.nombre}`}>
            <h2 style={{ margin: '0 0 1.5rem', fontSize: '1.25rem', fontWeight: '700', color: '#1f2937' }}>
                {docente.apellido}, {docente.nombre} — Horario semanal
            </h2>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, minmax(0, 1fr))', gap: '1rem' }}>
                {Object.entries(dias).map(([clave, label]) => (
                    <div key={clave} style={{ backgroundColor: 'white', borderRadius: '0.75rem', boxShadow: '0 1px 4px rgba(0,0,0,0.08)', overflow: 'hidden' }}>
                        <div style={{ backgroundColor: '#1f2937', color: 'white', padding: '0.625rem 0.875rem', fontWeight: '700', fontSize: '0.8125rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                            {label}
                        </div>
                        <div style={{ padding: '0.625rem', display: 'flex', flexDirection: 'column', gap: '0.5rem', minHeight: '140px' }}>
                            {porDia(clave).map(c => (
                                <div key={c.id} style={{ backgroundColor: '#f0fdf4', border: '1px solid #dcfce7', borderRadius: '0.5rem', padding: '0.625rem' }}>
                                    <p style={{ margin: 0, fontSize: '0.75rem', fontWeight: '700', color: '#166534' }}>
                                        {hhmm(c.hora_inicio)} – {hhmm(c.hora_fin)}
                                    </p>
                                    <p style={{ margin: '0.25rem 0 0', fontSize: '0.8125rem', fontWeight: '600', color: '#111827' }}>
                                        {c.materia?.nombre}
                                    </p>
                                    <p style={{ margin: '0.125rem 0 0', fontSize: '0.75rem', color: '#6b7280' }}>
                                        Sección {c.seccion?.grado}° {c.seccion?.division?.toUpperCase()}
                                    </p>
                                    {c.aula && (
                                        <p style={{ margin: '0.125rem 0 0', fontSize: '0.7rem', color: '#9ca3af' }}>📍 {c.aula}</p>
                                    )}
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
