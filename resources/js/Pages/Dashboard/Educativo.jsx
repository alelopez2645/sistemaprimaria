import { usePage, Link } from '@inertiajs/react';
import Layout from '../../Components/Layout';

const KPI = ({ label, valor, sub, color, icon, href }) => {
    const card = (
        <div style={{ backgroundColor: 'white', borderRadius: '0.75rem', padding: '1.25rem', boxShadow: '0 1px 4px rgba(0,0,0,0.07)', borderTop: `4px solid ${color}`, cursor: href ? 'pointer' : 'default', transition: 'box-shadow 0.15s' }}
            onMouseEnter={e => href && (e.currentTarget.style.boxShadow = '0 4px 12px rgba(0,0,0,0.12)')}
            onMouseLeave={e => href && (e.currentTarget.style.boxShadow = '0 1px 4px rgba(0,0,0,0.07)')}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <div>
                    <p style={{ margin: '0 0 0.375rem', fontSize: '0.7rem', fontWeight: '700', color: '#9ca3af', textTransform: 'uppercase', letterSpacing: '0.06em' }}>{label}</p>
                    <p style={{ margin: 0, fontSize: '2rem', fontWeight: '800', color }}>{valor}</p>
                    {sub && <p style={{ margin: '0.25rem 0 0', fontSize: '0.75rem', color: '#9ca3af' }}>{sub}</p>}
                </div>
                <span style={{ fontSize: '2rem', opacity: 0.25 }}>{icon}</span>
            </div>
        </div>
    );
    return href ? <Link href={href} style={{ textDecoration: 'none' }}>{card}</Link> : card;
};

const BarraEstado = ({ label, valor, total, color }) => {
    const pct = total > 0 ? Math.round((valor / total) * 100) : 0;
    return (
        <div style={{ marginBottom: '0.875rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.25rem' }}>
                <span style={{ fontSize: '0.8125rem', color: '#374151' }}>{label}</span>
                <span style={{ fontSize: '0.8125rem', fontWeight: '700', color }}>{valor} <span style={{ color: '#9ca3af', fontWeight: '400' }}>({pct}%)</span></span>
            </div>
            <div style={{ height: '6px', backgroundColor: '#f3f4f6', borderRadius: '9999px', overflow: 'hidden' }}>
                <div style={{ height: '100%', width: `${pct}%`, backgroundColor: color, borderRadius: '9999px', transition: 'width 0.6s ease' }} />
            </div>
        </div>
    );
};

export default function Educativo() {
    const {
        totalAlumnos, alumnosInscritos, alumnosEnAlerta,
        sinAsistenciaHoy, promedioGeneral,
        distribucionNotas, seccionesSinAsistencia,
        periodos, periodosAbiertos,
    } = usePage().props;

    const hoy = new Date().toLocaleDateString('es-AR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });

    const colDist = {
        promovido:  '#16a34a',
        regular:    '#f59e0b',
        en_proceso: '#dc2626',
    };

    return (
        <Layout titulo="Dashboard Educativo">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem', flexWrap: 'wrap', gap: '0.5rem' }}>
                <h2 style={{ margin: 0, fontSize: '1.25rem', fontWeight: '700', color: '#1f2937' }}>Panel de la Direccion</h2>
                <span style={{ fontSize: '0.8125rem', color: '#9ca3af', textTransform: 'capitalize' }}>{hoy}</span>
            </div>

            {/* KPIs principales */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: '1rem', marginBottom: '1.5rem' }}>
                <KPI label="Alumnos activos"      valor={totalAlumnos}       color="#3b82f6" icon="🎒" href="/alumnos" />
                <KPI label="Inscriptos"            valor={alumnosInscritos}   color="#8b5cf6" icon="📋" href="/inscripciones"
                    sub={`${totalAlumnos - alumnosInscritos} sin inscribir`} />
                <KPI label="Alertas inasistencias" valor={alumnosEnAlerta}    color={alumnosEnAlerta > 0 ? '#dc2626' : '#16a34a'} icon="⚠️"
                    sub={alumnosEnAlerta > 0 ? 'Superaron el umbral' : 'Sin alertas'} href="/asistencia-alumnos/dashboard" />
                <KPI label="Secciones sin asist. hoy" valor={sinAsistenciaHoy} color={sinAsistenciaHoy > 0 ? '#f59e0b' : '#16a34a'} icon="📅"
                    sub={sinAsistenciaHoy > 0 ? 'Pendientes de carga' : 'Todas registradas'} />
                <KPI label="Promedio general"      valor={promedioGeneral ? Number(promedioGeneral).toFixed(1) : '—'}
                    color="#0ea5e9" icon="📊"
                    sub="Calificaciones numericas" />
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.25rem', marginBottom: '1.25rem' }}>

                {/* Distribucion de condicion */}
                <div style={{ backgroundColor: 'white', borderRadius: '0.75rem', padding: '1.5rem', boxShadow: '0 1px 4px rgba(0,0,0,0.07)' }}>
                    <p style={{ margin: '0 0 1.25rem', fontWeight: '700', color: '#111827', fontSize: '0.9375rem' }}>Condicion academica</p>
                    {distribucionNotas && Object.keys(distribucionNotas).length > 0 ? (
                        Object.entries(distribucionNotas).map(([k, v]) => (
                            <BarraEstado key={k} label={k.charAt(0).toUpperCase() + k.replace('_', ' ').slice(1)}
                                valor={v} total={Object.values(distribucionNotas).reduce((a, b) => a + b, 0)}
                                color={colDist[k] || '#6b7280'} />
                        ))
                    ) : (
                        <p style={{ color: '#9ca3af', fontSize: '0.875rem' }}>Sin calificaciones registradas.</p>
                    )}
                </div>

                {/* Periodos del ciclo */}
                <div style={{ backgroundColor: 'white', borderRadius: '0.75rem', padding: '1.5rem', boxShadow: '0 1px 4px rgba(0,0,0,0.07)' }}>
                    <p style={{ margin: '0 0 1.25rem', fontWeight: '700', color: '#111827', fontSize: '0.9375rem' }}>Periodos del ciclo activo</p>
                    {periodos && Object.keys(periodos).length > 0 ? (
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.625rem' }}>
                            {Object.entries(periodos).map(([key, label]) => {
                                const abierto = periodosAbiertos?.includes(key);
                                return (
                                    <div key={key} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', backgroundColor: abierto ? '#f0fdf4' : '#f9fafb', borderRadius: '0.5rem', padding: '0.625rem 0.875rem', border: `1px solid ${abierto ? '#bbf7d0' : '#e5e7eb'}` }}>
                                        <span style={{ fontSize: '0.8125rem', color: '#374151' }}>{label}</span>
                                        <span style={{ fontSize: '0.7rem', fontWeight: '700', color: abierto ? '#16a34a' : '#9ca3af' }}>
                                            {abierto ? 'Abierto' : 'Cerrado'}
                                        </span>
                                    </div>
                                );
                            })}
                        </div>
                    ) : (
                        <p style={{ color: '#9ca3af', fontSize: '0.875rem' }}>No hay ciclo lectivo activo.</p>
                    )}
                    <Link href="/ciclos-lectivos" style={{ display: 'inline-block', marginTop: '1rem', fontSize: '0.8125rem', color: '#2563eb', textDecoration: 'none', fontWeight: '500' }}>Gestionar ciclos →</Link>
                </div>
            </div>

            {/* Secciones sin asistencia */}
            {seccionesSinAsistencia?.length > 0 && (
                <div style={{ backgroundColor: '#fffbeb', border: '1px solid #fde68a', borderRadius: '0.75rem', padding: '1.25rem' }}>
                    <p style={{ margin: '0 0 1rem', fontWeight: '700', color: '#92400e', fontSize: '0.9375rem' }}>
                        ⚠️ Secciones sin asistencia registrada hoy
                    </p>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
                        {seccionesSinAsistencia.map(s => (
                            <Link key={s.id} href={`/asistencia-alumnos/crear?seccion_id=${s.id}`}
                                style={{ backgroundColor: '#fef3c7', color: '#92400e', padding: '0.375rem 0.875rem', borderRadius: '0.5rem', textDecoration: 'none', fontSize: '0.8125rem', fontWeight: '600', border: '1px solid #fde68a' }}>
                                {s.grado}° {s.division} — {s.turno}
                            </Link>
                        ))}
                    </div>
                </div>
            )}
        </Layout>
    );
}
