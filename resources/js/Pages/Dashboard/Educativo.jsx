import { Link, router, usePage } from '@inertiajs/react';

export default function Educativo() {
    const { kpis, promedios_por_seccion, aprobados_por_trimestre, distribucion_notas, umbral } = usePage().props;

    const BarraProgreso = ({ valor, max = 10, color = '#2563eb' }) => (
        <div style={{ width: '100%', backgroundColor: '#e5e7eb', borderRadius: '9999px', height: '8px' }}>
            <div style={{ width: `${Math.min((valor / max) * 100, 100)}%`, backgroundColor: color, height: '8px', borderRadius: '9999px', transition: 'width 0.5s' }} />
        </div>
    );

    const colorNota = (n) => n >= 8 ? '#16a34a' : n >= 7 ? '#059669' : n >= 4 ? '#f59e0b' : '#dc2626';

    return (
        <div style={{ minHeight: '100vh', backgroundColor: '#f3f4f6' }}>
            <header style={{ backgroundColor: '#1f2937', color: 'white', padding: '1.5rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                    <h1 style={{ fontSize: '1.5rem', fontWeight: 'bold', margin: 0 }}>🎓 Gestión Escolar</h1>
                    <p style={{ margin: '0.5rem 0 0 0', fontSize: '0.875rem', opacity: 0.9 }}>Dashboard Educativo — KPIs de Dirección</p>
                </div>
                <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
                    <Link href="/dashboard" style={{ color: '#9ca3af', textDecoration: 'none', fontSize: '0.875rem' }}>Inicio</Link>
                    <button onClick={() => router.post('/logout')} style={{ backgroundColor: '#ef4444', color: 'white', padding: '0.5rem 1rem', borderRadius: '0.375rem', border: 'none', cursor: 'pointer' }}>Cerrar sesión</button>
                </div>
            </header>

            <main style={{ maxWidth: '1280px', margin: '0 auto', padding: '2rem' }}>
                {/* KPIs principales */}
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem', marginBottom: '2rem' }}>
                    {[
                        { label: 'Alumnos activos',      valor: kpis.total_alumnos,      icon: '👥', bg: '#dbeafe', color: '#1e40af' },
                        { label: 'Inscriptos (ciclo actual)', valor: kpis.alumnos_inscritos, icon: '📋', bg: '#d1fae5', color: '#065f46' },
                        { label: 'En alerta inasistencia', valor: kpis.alumnos_en_alerta, icon: '⚠️', bg: '#fef3c7', color: '#92400e' },
                        { label: 'Secciones sin asistencia hoy', valor: kpis.sin_asistencia_hoy, icon: '📅', bg: '#fee2e2', color: '#991b1b' },
                    ].map(k => (
                        <div key={k.label} style={{ backgroundColor: 'white', borderRadius: '0.5rem', boxShadow: '0 1px 3px rgba(0,0,0,0.08)', padding: '1.5rem', borderTop: `4px solid ${k.color}` }}>
                            <p style={{ margin: '0 0 0.5rem', fontSize: '0.75rem', fontWeight: '700', color: '#6b7280', textTransform: 'uppercase', letterSpacing: '0.05em' }}>{k.label}</p>
                            <p style={{ margin: 0, fontSize: '2.25rem', fontWeight: 'bold', color: k.color }}>{k.icon} {k.valor}</p>
                        </div>
                    ))}
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem', marginBottom: '1.5rem' }}>
                    {/* Promedios por sección */}
                    <div style={{ backgroundColor: 'white', borderRadius: '0.5rem', boxShadow: '0 1px 3px rgba(0,0,0,0.08)', padding: '1.5rem' }}>
                        <h2 style={{ margin: '0 0 1.25rem', fontSize: '1rem', fontWeight: 'bold', color: '#1f2937' }}>📊 Promedio por Sección</h2>
                        {promedios_por_seccion.length > 0 ? (
                            <div style={{ display: 'grid', gap: '0.875rem' }}>
                                {promedios_por_seccion.map((sec, i) => (
                                    <div key={i}>
                                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.25rem' }}>
                                            <span style={{ fontSize: '0.875rem', fontWeight: '500', color: '#374151' }}>{sec.seccion} — Turno {sec.turno}</span>
                                            <span style={{ fontSize: '0.875rem', fontWeight: '700', color: colorNota(sec.promedio) }}>{sec.promedio}</span>
                                        </div>
                                        <BarraProgreso valor={sec.promedio} max={10} color={colorNota(sec.promedio)} />
                                        <p style={{ margin: '0.2rem 0 0', fontSize: '0.7rem', color: '#9ca3af' }}>{sec.alumnos} alumnos</p>
                                    </div>
                                ))}
                            </div>
                        ) : <p style={{ color: '#6b7280', fontSize: '0.875rem' }}>Sin datos de calificaciones todavía.</p>}
                    </div>

                    {/* Aprobados por trimestre */}
                    <div style={{ backgroundColor: 'white', borderRadius: '0.5rem', boxShadow: '0 1px 3px rgba(0,0,0,0.08)', padding: '1.5rem' }}>
                        <h2 style={{ margin: '0 0 1.25rem', fontSize: '1rem', fontWeight: 'bold', color: '#1f2937' }}>✅ % Aprobados por Trimestre</h2>
                        {aprobados_por_trimestre.length > 0 ? (
                            <div style={{ display: 'grid', gap: '1.25rem' }}>
                                {aprobados_por_trimestre.map(t => (
                                    <div key={t.trimestre}>
                                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.375rem' }}>
                                            <span style={{ fontSize: '0.875rem', fontWeight: '600', color: '#374151' }}>{t.trimestre}° Trimestre</span>
                                            <span style={{ fontSize: '0.875rem', fontWeight: '700', color: t.porcentaje >= 70 ? '#16a34a' : '#dc2626' }}>{t.porcentaje}%</span>
                                        </div>
                                        <BarraProgreso valor={t.porcentaje} max={100} color={t.porcentaje >= 70 ? '#16a34a' : '#f59e0b'} />
                                        <p style={{ margin: '0.2rem 0 0', fontSize: '0.7rem', color: '#9ca3af' }}>{t.aprobados} de {t.total} boletines</p>
                                    </div>
                                ))}
                            </div>
                        ) : <p style={{ color: '#6b7280', fontSize: '0.875rem' }}>Sin boletines generados todavía.</p>}
                    </div>
                </div>

                {/* Distribución de notas */}
                <div style={{ backgroundColor: 'white', borderRadius: '0.5rem', boxShadow: '0 1px 3px rgba(0,0,0,0.08)', padding: '1.5rem' }}>
                    <h2 style={{ margin: '0 0 1.25rem', fontSize: '1rem', fontWeight: 'bold', color: '#1f2937' }}>📈 Distribución de Calificaciones</h2>
                    {distribucion_notas.length > 0 ? (
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '1rem' }}>
                            {distribucion_notas.map((d, i) => {
                                const total = distribucion_notas.reduce((acc, n) => acc + n.cantidad, 0);
                                const pct = total > 0 ? Math.round((d.cantidad / total) * 100) : 0;
                                const colores = ['#dc2626', '#f59e0b', '#16a34a', '#2563eb'];
                                return (
                                    <div key={i} style={{ textAlign: 'center', padding: '1.25rem', backgroundColor: '#f8fafc', borderRadius: '0.5rem', border: '1px solid #e2e8f0' }}>
                                        <p style={{ margin: '0 0 0.5rem', fontSize: '0.75rem', fontWeight: '700', color: '#6b7280' }}>{d.rango}</p>
                                        <p style={{ margin: '0 0 0.5rem', fontSize: '2rem', fontWeight: 'bold', color: colores[i] || '#374151' }}>{d.cantidad}</p>
                                        <p style={{ margin: 0, fontSize: '0.875rem', color: '#9ca3af' }}>{pct}% del total</p>
                                    </div>
                                );
                            })}
                        </div>
                    ) : <p style={{ color: '#6b7280', fontSize: '0.875rem' }}>Sin calificaciones registradas todavía.</p>}
                </div>

                {/* Links rápidos */}
                <div style={{ marginTop: '1.5rem', display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
                    {[
                        { href: '/asistencia-alumnos/dashboard', label: '📅 Asistencia de alumnos' },
                        { href: '/inscripciones', label: '📋 Inscripciones' },
                        { href: '/calificaciones', label: '📝 Calificaciones' },
                        { href: '/boletines', label: '📊 Boletines' },
                    ].map(l => (
                        <Link key={l.href} href={l.href}
                            style={{ backgroundColor: 'white', color: '#374151', padding: '0.625rem 1.25rem', borderRadius: '0.375rem', textDecoration: 'none', border: '1px solid #e5e7eb', fontWeight: '500', fontSize: '0.875rem' }}>
                            {l.label}
                        </Link>
                    ))}
                </div>
            </main>
        </div>
    );
}