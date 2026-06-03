import { Link, router, usePage } from '@inertiajs/react';

export default function Dashboard() {
    const { secciones, alertas, umbral, fecha_hoy } = usePage().props;
    const flash = usePage().props.flash || {};

    const completas  = secciones.filter(s => s.completo).length;
    const pendientes = secciones.filter(s => !s.completo && s.total > 0).length;

    return (
        <div style={{ minHeight: '100vh', backgroundColor: '#f9fafb' }}>
            <header style={{ backgroundColor: '#1f2937', color: 'white', padding: '1.5rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                    <h1 style={{ fontSize: '1.5rem', fontWeight: 'bold', margin: 0 }}>🎓 Gestión Escolar</h1>
                    <p style={{ margin: '0.5rem 0 0 0', fontSize: '0.875rem', opacity: 0.9 }}>Asistencia de Alumnos — Dashboard</p>
                </div>
                <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
                    <Link href="/dashboard" style={{ color: '#9ca3af', textDecoration: 'none', fontSize: '0.875rem' }}>Inicio</Link>
                    <button onClick={() => router.post('/logout')} style={{ backgroundColor: '#ef4444', color: 'white', padding: '0.5rem 1rem', borderRadius: '0.375rem', border: 'none', cursor: 'pointer' }}>Cerrar sesión</button>
                </div>
            </header>

            <main style={{ maxWidth: '1200px', margin: '0 auto', padding: '2rem' }}>
                {flash.success && <div style={{ backgroundColor: '#dcfce7', color: '#166534', padding: '1rem', borderRadius: '0.375rem', marginBottom: '1.5rem' }}>✅ {flash.success}</div>}

                {/* KPIs del día */}
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '1rem', marginBottom: '2rem' }}>
                    {[
                        { label: 'Secciones completas', valor: completas,  color: '#16a34a', bg: '#dcfce7', icon: '✅' },
                        { label: 'Secciones pendientes', valor: pendientes, color: '#92400e', bg: '#fef3c7', icon: '⏳' },
                        { label: 'Alertas de inasistencia', valor: alertas.length, color: '#991b1b', bg: '#fee2e2', icon: '⚠️' },
                    ].map(k => (
                        <div key={k.label} style={{ backgroundColor: k.bg, border: `1px solid ${k.color}30`, borderRadius: '0.5rem', padding: '1.25rem' }}>
                            <p style={{ margin: '0 0 0.25rem', fontSize: '0.75rem', fontWeight: '700', color: k.color, textTransform: 'uppercase' }}>{k.label}</p>
                            <p style={{ margin: 0, fontSize: '2rem', fontWeight: 'bold', color: k.color }}>{k.icon} {k.valor}</p>
                        </div>
                    ))}
                </div>

                {/* Secciones del día */}
                <div style={{ backgroundColor: 'white', borderRadius: '0.5rem', boxShadow: '0 1px 3px rgba(0,0,0,0.1)', padding: '1.5rem', marginBottom: '2rem' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                        <h2 style={{ margin: 0, fontSize: '1.125rem', fontWeight: 'bold', color: '#1f2937' }}>
                            📅 Secciones — {new Date(fecha_hoy + 'T12:00:00').toLocaleDateString('es-AR', { weekday: 'long', day: 'numeric', month: 'long' })}
                        </h2>
                        <Link href="/asistencia-alumnos/cargar" style={{ backgroundColor: '#2563eb', color: 'white', padding: '0.5rem 1.25rem', borderRadius: '0.375rem', textDecoration: 'none', fontWeight: '500', fontSize: '0.875rem' }}>
                            ➕ Cargar asistencia
                        </Link>
                    </div>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: '0.75rem' }}>
                        {secciones.map(sec => (
                            <div key={sec.id} style={{ border: `2px solid ${sec.completo ? '#16a34a' : '#f59e0b'}`, borderRadius: '0.5rem', padding: '1rem', backgroundColor: sec.completo ? '#f0fdf4' : '#fffbeb' }}>
                                <p style={{ margin: '0 0 0.25rem', fontWeight: '700', color: '#1f2937', fontSize: '1rem' }}>{sec.grado}° {sec.division}</p>
                                <p style={{ margin: '0 0 0.5rem', fontSize: '0.75rem', color: '#6b7280' }}>Turno {sec.turno}</p>
                                <p style={{ margin: '0 0 0.75rem', fontSize: '0.8rem', color: '#374151' }}>
                                    {sec.cargados}/{sec.total} alumnos
                                </p>
                                <div style={{ width: '100%', backgroundColor: '#e5e7eb', borderRadius: '9999px', height: '6px', marginBottom: '0.75rem' }}>
                                    <div style={{ width: `${sec.total > 0 ? (sec.cargados / sec.total) * 100 : 0}%`, backgroundColor: sec.completo ? '#16a34a' : '#f59e0b', height: '6px', borderRadius: '9999px', transition: 'width 0.3s' }} />
                                </div>
                                {!sec.completo && (
                                    <Link href={`/asistencia-alumnos/cargar?seccion_id=${sec.id}&fecha=${fecha_hoy}`}
                                        style={{ display: 'block', textAlign: 'center', backgroundColor: '#2563eb', color: 'white', padding: '0.375rem', borderRadius: '0.25rem', textDecoration: 'none', fontSize: '0.75rem', fontWeight: '500' }}>
                                        Cargar →
                                    </Link>
                                )}
                            </div>
                        ))}
                        {secciones.length === 0 && <p style={{ color: '#6b7280', gridColumn: '1/-1' }}>No hay secciones activas en el ciclo lectivo actual.</p>}
                    </div>
                </div>

                {/* Alertas de inasistencia */}
                {alertas.length > 0 && (
                    <div style={{ backgroundColor: 'white', borderRadius: '0.5rem', boxShadow: '0 1px 3px rgba(0,0,0,0.1)', padding: '1.5rem' }}>
                        <h2 style={{ margin: '0 0 1rem', fontSize: '1.125rem', fontWeight: 'bold', color: '#991b1b' }}>
                            ⚠️ Alertas de Inasistencia (umbral: {umbral}%)
                        </h2>
                        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                            <thead>
                                <tr style={{ backgroundColor: '#fee2e2' }}>
                                    {['Alumno', 'Sección', 'Ausencias', '% Inasistencias'].map(h => (
                                        <th key={h} style={{ padding: '0.75rem 1rem', textAlign: 'left', fontSize: '0.8rem', fontWeight: '700', color: '#991b1b' }}>{h}</th>
                                    ))}
                                </tr>
                            </thead>
                            <tbody>
                                {alertas.map((a, i) => (
                                    <tr key={i} style={{ borderTop: '1px solid #fee2e2' }}>
                                        <td style={{ padding: '0.75rem 1rem', fontWeight: '500' }}>
                                            <Link href={`/asistencia-alumnos/reporte/${a.alumno_id}`} style={{ color: '#2563eb', textDecoration: 'none' }}>
                                                {a.apellido}, {a.nombre}
                                            </Link>
                                        </td>
                                        <td style={{ padding: '0.75rem 1rem', color: '#374151', fontSize: '0.875rem' }}>{a.grado}° {a.division}</td>
                                        <td style={{ padding: '0.75rem 1rem', color: '#374151' }}>{a.ausencias}/{a.total_dias}</td>
                                        <td style={{ padding: '0.75rem 1rem' }}>
                                            <span style={{ backgroundColor: a.porcentaje >= 20 ? '#fee2e2' : '#fef3c7', color: a.porcentaje >= 20 ? '#991b1b' : '#92400e', padding: '0.2rem 0.6rem', borderRadius: '0.25rem', fontWeight: '700', fontSize: '0.875rem' }}>
                                                {a.porcentaje}%
                                            </span>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </main>
        </div>
    );
}