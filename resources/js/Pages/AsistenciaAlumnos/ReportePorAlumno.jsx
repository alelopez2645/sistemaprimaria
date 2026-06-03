import { Link, router, usePage } from '@inertiajs/react';

export default function ReportePorAlumno() {
    const { alumno, asistencias, resumen } = usePage().props;

    const estadoColores = {
        presente:              { bg: '#dcfce7', color: '#166534', label: 'Presente' },
        ausente_injustificado: { bg: '#fee2e2', color: '#991b1b', label: 'Aus. Injustificado' },
        ausente_justificado:   { bg: '#fef3c7', color: '#92400e', label: 'Aus. Justificado' },
        tardanza:              { bg: '#dbeafe', color: '#1e40af', label: 'Tardanza' },
    };

    const pct = resumen.porcentaje_inasistencias;
    const colorPct = pct >= 20 ? '#991b1b' : pct >= 10 ? '#92400e' : '#16a34a';
    const bgPct    = pct >= 20 ? '#fee2e2' : pct >= 10 ? '#fef3c7' : '#dcfce7';

    return (
        <div style={{ minHeight: '100vh', backgroundColor: '#f9fafb' }}>
            <header style={{ backgroundColor: '#1f2937', color: 'white', padding: '1.5rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                    <h1 style={{ fontSize: '1.5rem', fontWeight: 'bold', margin: 0 }}>🎓 Gestión Escolar</h1>
                    <p style={{ margin: '0.5rem 0 0 0', fontSize: '0.875rem', opacity: 0.9 }}>Reporte de Asistencia</p>
                </div>
                <button onClick={() => router.post('/logout')} style={{ backgroundColor: '#ef4444', color: 'white', padding: '0.5rem 1rem', borderRadius: '0.375rem', border: 'none', cursor: 'pointer' }}>Cerrar sesión</button>
            </header>

            <main style={{ maxWidth: '900px', margin: '0 auto', padding: '2rem' }}>
                <Link href="/asistencia-alumnos/dashboard" style={{ color: '#2563eb', textDecoration: 'none', display: 'inline-block', marginBottom: '1.5rem' }}>← Volver al Dashboard</Link>

                {/* Encabezado alumno */}
                <div style={{ backgroundColor: 'white', padding: '1.5rem 2rem', borderRadius: '0.5rem', boxShadow: '0 1px 3px rgba(0,0,0,0.1)', marginBottom: '1.5rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
                    <div>
                        <h2 style={{ margin: '0 0 0.25rem', fontSize: '1.25rem', fontWeight: 'bold', color: '#111827' }}>
                            {alumno.apellido}, {alumno.nombre}
                        </h2>
                        <p style={{ margin: 0, color: '#6b7280', fontSize: '0.875rem' }}>Legajo: {alumno.legajo}</p>
                    </div>
                    <div style={{ backgroundColor: bgPct, border: `1px solid ${colorPct}40`, borderRadius: '0.5rem', padding: '0.75rem 1.25rem', textAlign: 'center' }}>
                        <p style={{ margin: '0 0 0.125rem', fontSize: '0.7rem', fontWeight: '700', color: colorPct, textTransform: 'uppercase' }}>% Inasistencias</p>
                        <p style={{ margin: 0, fontSize: '1.75rem', fontWeight: 'bold', color: colorPct }}>{pct}%</p>
                    </div>
                </div>

                {/* Resumen cards */}
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))', gap: '0.75rem', marginBottom: '1.5rem' }}>
                    {[
                        { label: 'Presentes',  valor: resumen.presente,              col: '#166534', bg: '#dcfce7' },
                        { label: 'Aus. Injust.', valor: resumen.ausente_injustificado, col: '#991b1b', bg: '#fee2e2' },
                        { label: 'Aus. Justif.', valor: resumen.ausente_justificado,   col: '#92400e', bg: '#fef3c7' },
                        { label: 'Tardanzas',  valor: resumen.tardanza,              col: '#1e40af', bg: '#dbeafe' },
                    ].map(c => (
                        <div key={c.label} style={{ backgroundColor: c.bg, borderRadius: '0.5rem', padding: '1rem', textAlign: 'center' }}>
                            <p style={{ margin: '0 0 0.25rem', fontSize: '0.7rem', fontWeight: '700', color: c.col, textTransform: 'uppercase' }}>{c.label}</p>
                            <p style={{ margin: 0, fontSize: '1.5rem', fontWeight: 'bold', color: c.col }}>{c.valor}</p>
                        </div>
                    ))}
                </div>

                {/* Tabla de asistencias */}
                <div style={{ backgroundColor: 'white', borderRadius: '0.5rem', boxShadow: '0 1px 3px rgba(0,0,0,0.1)', overflow: 'hidden' }}>
                    <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                        <thead>
                            <tr style={{ backgroundColor: '#f3f4f6' }}>
                                {['Fecha', 'Estado', 'Observaciones'].map(h => (
                                    <th key={h} style={{ padding: '0.875rem 1rem', textAlign: 'left', fontWeight: '600', color: '#374151', fontSize: '0.875rem' }}>{h}</th>
                                ))}
                            </tr>
                        </thead>
                        <tbody>
                            {asistencias.map(a => {
                                const col = estadoColores[a.estado] || {};
                                return (
                                    <tr key={a.id} style={{ borderTop: '1px solid #e5e7eb' }}>
                                        <td style={{ padding: '0.75rem 1rem', color: '#374151', fontSize: '0.875rem' }}>
                                            {new Date(a.fecha + 'T12:00:00').toLocaleDateString('es-AR', { weekday: 'short', day: 'numeric', month: 'short' })}
                                        </td>
                                        <td style={{ padding: '0.75rem 1rem' }}>
                                            <span style={{ backgroundColor: col.bg, color: col.color, padding: '0.2rem 0.6rem', borderRadius: '0.25rem', fontSize: '0.75rem', fontWeight: '600' }}>
                                                {col.label}
                                            </span>
                                        </td>
                                        <td style={{ padding: '0.75rem 1rem', color: '#6b7280', fontSize: '0.875rem' }}>{a.observaciones || '—'}</td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                    {asistencias.length === 0 && (
                        <div style={{ padding: '3rem', textAlign: 'center', color: '#6b7280' }}>No hay registros de asistencia para este alumno.</div>
                    )}
                </div>
            </main>
        </div>
    );
}