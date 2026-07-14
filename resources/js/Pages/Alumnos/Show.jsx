import { Link, router, usePage } from '@inertiajs/react';
import Layout from '../../Components/Layout';
import { PERIODOS } from '../../constants/periodos';

export default function Show() {
    const { alumno, calificaciones, asistenciaResumen } = usePage().props;

    const tutorPpal = alumno.tutores?.find(t => t.pivot?.es_responsable_principal);

    const colPeriodo = (nota) => {
        if (!nota) return { color: '#9ca3af', bg: '#f9fafb' };
        if (nota >= 7) return { color: '#166534', bg: '#dcfce7' };
        if (nota >= 5) return { color: '#92400e', bg: '#fef3c7' };
        return { color: '#991b1b', bg: '#fee2e2' };
    };

    // Agrupar calificaciones por materia
    const porMateria = calificaciones?.reduce((acc, c) => {
        const k = c.materia?.nombre || 'Sin materia';
        if (!acc[k]) acc[k] = {};
        acc[k][c.periodo] = c;
        return acc;
    }, {}) || {};

    return (
        <Layout titulo="Legajo del Alumno" volver="/alumnos">
            <div style={{ maxWidth: '960px' }}>

                {/* Header */}
                <div style={{ backgroundColor: 'white', borderRadius: '0.75rem', padding: '1.5rem 2rem', boxShadow: '0 1px 4px rgba(0,0,0,0.08)', marginBottom: '1.25rem', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '1rem' }}>
                    <div>
                        <h2 style={{ margin: '0 0 0.375rem', fontSize: '1.5rem', fontWeight: '700', color: '#111827' }}>{alumno.apellido}, {alumno.nombre}</h2>
                        <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
                            <span style={{ fontSize: '0.875rem', color: '#6b7280' }}>Legajo: <code style={{ backgroundColor: '#f3f4f6', padding: '0.125rem 0.375rem', borderRadius: '0.25rem' }}>{alumno.legajo}</code></span>
                            <span style={{ fontSize: '0.875rem', color: '#6b7280' }}>DNI: {alumno.dni}</span>
                            <span style={{ fontSize: '0.875rem', color: '#6b7280' }}>Nac: {alumno.fecha_nacimiento ? new Date(alumno.fecha_nacimiento).toLocaleDateString('es-AR') : '—'}</span>
                        </div>
                    </div>
                    <div style={{ display: 'flex', gap: '0.5rem' }}>
                        <Link href={`/alumnos/${alumno.id}/edit`} style={{ backgroundColor: '#dcfce7', color: '#166534', padding: '0.375rem 0.875rem', borderRadius: '0.375rem', textDecoration: 'none', fontWeight: '600', fontSize: '0.8125rem' }}>Editar</Link>
                        <Link href={`/inscripciones/create?alumno_id=${alumno.id}`} style={{ backgroundColor: '#dbeafe', color: '#1e40af', padding: '0.375rem 0.875rem', borderRadius: '0.375rem', textDecoration: 'none', fontWeight: '600', fontSize: '0.8125rem' }}>Inscribir</Link>
                    </div>
                </div>

                {/* Datos medicos y tutor */}
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.25rem', marginBottom: '1.25rem' }}>
                    <div style={{ backgroundColor: 'white', borderRadius: '0.75rem', padding: '1.25rem 1.5rem', boxShadow: '0 1px 4px rgba(0,0,0,0.08)' }}>
                        <p style={{ margin: '0 0 0.875rem', fontWeight: '700', fontSize: '0.875rem', color: '#374151', borderBottom: '1px solid #f3f4f6', paddingBottom: '0.625rem' }}>Datos medicos</p>
                        {[['Obra social', alumno.obra_social], ['Alergias', alumno.alergias], ['Notas medicas', alumno.datos_medicos]].map(([k, v]) => (
                            <div key={k} style={{ marginBottom: '0.625rem' }}>
                                <p style={{ margin: '0 0 0.125rem', fontSize: '0.7rem', color: '#9ca3af', fontWeight: '700', textTransform: 'uppercase' }}>{k}</p>
                                <p style={{ margin: 0, fontSize: '0.875rem', color: v ? '#111827' : '#d1d5db' }}>{v || '—'}</p>
                            </div>
                        ))}
                    </div>
                    <div style={{ backgroundColor: 'white', borderRadius: '0.75rem', padding: '1.25rem 1.5rem', boxShadow: '0 1px 4px rgba(0,0,0,0.08)' }}>
                        <p style={{ margin: '0 0 0.875rem', fontWeight: '700', fontSize: '0.875rem', color: '#374151', borderBottom: '1px solid #f3f4f6', paddingBottom: '0.625rem' }}>Familia / Tutores</p>
                        {alumno.tutores?.length > 0 ? alumno.tutores.map(t => (
                            <div key={t.id} style={{ marginBottom: '0.75rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                <div>
                                    <p style={{ margin: '0 0 0.125rem', fontWeight: '600', fontSize: '0.875rem', color: '#111827' }}>{t.apellido}, {t.nombre}</p>
                                    <p style={{ margin: 0, fontSize: '0.75rem', color: '#6b7280' }}>{t.pivot?.vinculo} · {t.telefono}</p>
                                </div>
                                {t.pivot?.es_responsable_principal && (
                                    <span style={{ backgroundColor: '#dbeafe', color: '#1e40af', padding: '0.125rem 0.5rem', borderRadius: '0.25rem', fontSize: '0.65rem', fontWeight: '700' }}>Principal</span>
                                )}
                            </div>
                        )) : <p style={{ color: '#9ca3af', fontSize: '0.875rem' }}>Sin tutores registrados.</p>}
                    </div>
                </div>

                {/* Asistencia resumen */}
                {asistenciaResumen && (
                    <div style={{ backgroundColor: 'white', borderRadius: '0.75rem', padding: '1.25rem 1.5rem', boxShadow: '0 1px 4px rgba(0,0,0,0.08)', marginBottom: '1.25rem' }}>
                        <p style={{ margin: '0 0 0.875rem', fontWeight: '700', fontSize: '0.875rem', color: '#374151', borderBottom: '1px solid #f3f4f6', paddingBottom: '0.625rem' }}>Resumen de asistencia</p>
                        <div style={{ display: 'flex', gap: '1.5rem', flexWrap: 'wrap' }}>
                            {[
                                { label: 'Presentes', valor: asistenciaResumen.presentes, color: '#16a34a' },
                                { label: 'Ausentes', valor: asistenciaResumen.ausentes, color: '#dc2626' },
                                { label: '% Inasistencias', valor: asistenciaResumen.porcentaje + '%', color: asistenciaResumen.porcentaje >= 10 ? '#dc2626' : '#374151' },
                            ].map(k => (
                                <div key={k.label} style={{ textAlign: 'center' }}>
                                    <p style={{ margin: '0 0 0.125rem', fontSize: '1.5rem', fontWeight: '800', color: k.color }}>{k.valor}</p>
                                    <p style={{ margin: 0, fontSize: '0.7rem', color: '#9ca3af', textTransform: 'uppercase' }}>{k.label}</p>
                                </div>
                            ))}
                            {asistenciaResumen.porcentaje >= 10 && (
                                <div style={{ backgroundColor: '#fee2e2', color: '#991b1b', padding: '0.5rem 1rem', borderRadius: '0.5rem', fontSize: '0.8125rem', fontWeight: '600', display: 'flex', alignItems: 'center', gap: '0.375rem' }}>
                                    ⚠️ Supero el umbral de inasistencias
                                </div>
                            )}
                        </div>
                    </div>
                )}

                {/* Calificaciones por materia */}
                <div style={{ backgroundColor: 'white', borderRadius: '0.75rem', boxShadow: '0 1px 4px rgba(0,0,0,0.08)', overflow: 'hidden' }}>
                    <div style={{ padding: '1.25rem 1.5rem', borderBottom: '1px solid #f3f4f6', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <p style={{ margin: 0, fontWeight: '700', fontSize: '0.875rem', color: '#374151' }}>Calificaciones</p>
                        <Link href={`/boletines/alumno/${alumno.id}`} style={{ backgroundColor: '#f3e8ff', color: '#6b21a8', padding: '0.25rem 0.75rem', borderRadius: '0.375rem', textDecoration: 'none', fontSize: '0.75rem', fontWeight: '600' }}>Ver boletines</Link>
                    </div>
                    {Object.keys(porMateria).length > 0 ? (
                        <div style={{ overflowX: 'auto' }}>
                            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                                <thead>
                                    <tr>
                                        <th style={{ padding: '0.625rem 1rem', textAlign: 'left', fontSize: '0.75rem', fontWeight: '700', color: '#6b7280', textTransform: 'uppercase', backgroundColor: '#f9fafb', borderBottom: '1px solid #e5e7eb' }}>Materia</th>
                                        {Object.entries(PERIODOS).map(([k, v]) => (
                                            <th key={k} style={{ padding: '0.625rem 0.5rem', textAlign: 'center', fontSize: '0.7rem', fontWeight: '700', color: '#6b7280', textTransform: 'uppercase', backgroundColor: '#f9fafb', borderBottom: '1px solid #e5e7eb', whiteSpace: 'nowrap' }}>{v}</th>
                                        ))}
                                    </tr>
                                </thead>
                                <tbody>
                                    {Object.entries(porMateria).map(([materia, notas]) => (
                                        <tr key={materia} onMouseEnter={e => e.currentTarget.style.backgroundColor = '#f9fafb'} onMouseLeave={e => e.currentTarget.style.backgroundColor = 'transparent'}>
                                            <td style={{ padding: '0.625rem 1rem', fontSize: '0.875rem', fontWeight: '500', color: '#111827', borderBottom: '1px solid #f3f4f6' }}>{materia}</td>
                                            {Object.keys(PERIODOS).map(p => {
                                                const cal = notas[p];
                                                const valor = cal ? (cal.escala === 'numerica' ? cal.calificacion : cal.calificacion_conceptual) : null;
                                                const c = cal?.escala === 'numerica' ? colPeriodo(parseFloat(valor)) : { bg: '#f3f4f6', color: '#374151' };
                                                return (
                                                    <td key={p} style={{ padding: '0.5rem', textAlign: 'center', borderBottom: '1px solid #f3f4f6' }}>
                                                        {valor ? (
                                                            <span style={{ backgroundColor: c.bg, color: c.color, padding: '0.2rem 0.5rem', borderRadius: '0.25rem', fontSize: '0.875rem', fontWeight: '700', display: 'inline-block', minWidth: '2rem' }}>
                                                                {valor}
                                                            </span>
                                                        ) : <span style={{ color: '#e5e7eb' }}>—</span>}
                                                    </td>
                                                );
                                            })}
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    ) : (
                        <div style={{ padding: '2rem', textAlign: 'center', color: '#9ca3af', fontSize: '0.875rem' }}>Sin calificaciones registradas.</div>
                    )}
                </div>
            </div>
        </Layout>
    );
}
