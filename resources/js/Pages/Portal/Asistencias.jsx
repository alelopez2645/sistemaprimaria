import { Link, usePage } from '@inertiajs/react';

const ESTADO_CONFIG = {
    presente:              { label: 'Presente',             bg: '#dcfce7', text: '#16a34a', icon: '✓' },
    ausente_injustificado: { label: 'Ausente injustificado', bg: '#fee2e2', text: '#dc2626', icon: '✗' },
    ausente_justificado:   { label: 'Ausente justificado',  bg: '#fef9c3', text: '#a16207', icon: '⚠' },
    tardanza:              { label: 'Tardanza',              bg: '#dbeafe', text: '#1d4ed8', icon: '⏱' },
};

const MESES_ES = [
    '', 'Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio',
    'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre',
];

export default function Asistencias() {
    const { alumno, inscripcion, asistencias, estadisticas, alerta } = usePage().props;

    // Agrupar asistencias por mes para mostrarlas organizadas
    const porMes = (asistencias ?? []).reduce((acc, item) => {
        const fecha = new Date(item.fecha);
        const key = `${fecha.getFullYear()}-${String(fecha.getMonth() + 1).padStart(2, '0')}`;
        if (!acc[key]) acc[key] = [];
        acc[key].push(item);
        return acc;
    }, {});

    const mesesOrdenados = Object.keys(porMes).sort().reverse();

    return (
        <div style={{ minHeight: '100vh', backgroundColor: '#f3f4f6' }}>

            {/* ── Header ───────────────────────────────────────────────── */}
            <header style={{
                background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                color: 'white',
                padding: '1.25rem 2rem',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                boxShadow: '0 2px 8px rgba(0,0,0,0.15)',
            }}>
                <div>
                    <h1 style={{ fontSize: '1.5rem', fontWeight: '700', margin: 0 }}>
                        ✓ Asistencias
                    </h1>
                    <p style={{ margin: '0.25rem 0 0', fontSize: '0.875rem', opacity: 0.9 }}>
                        {alumno?.apellido}, {alumno?.nombre} · Legajo {alumno?.legajo}
                    </p>
                </div>
                <Link
                    href="/portal-familias/dashboard"
                    style={{
                        backgroundColor: 'rgba(255,255,255,0.15)',
                        color: 'white',
                        padding: '0.5rem 1.25rem',
                        borderRadius: '0.5rem',
                        border: '1px solid rgba(255,255,255,0.3)',
                        textDecoration: 'none',
                        fontWeight: '500',
                        fontSize: '0.875rem',
                    }}
                >
                    ← Volver
                </Link>
            </header>

            <main style={{ maxWidth: '960px', margin: '2rem auto', padding: '0 1.5rem' }}>

                {/* ── Alerta de inasistencias ──────────────────────────── */}
                {alerta && (
                    <div style={{
                        backgroundColor: alerta.nivel === 'critico' ? '#fef2f2' : '#fffbeb',
                        border: `1px solid ${alerta.nivel === 'critico' ? '#fca5a5' : '#fcd34d'}`,
                        borderLeft: `4px solid ${alerta.nivel === 'critico' ? '#dc2626' : '#f59e0b'}`,
                        borderRadius: '0.5rem',
                        padding: '1rem 1.25rem',
                        marginBottom: '1.5rem',
                        color: alerta.nivel === 'critico' ? '#991b1b' : '#78350f',
                    }}>
                        <p style={{ margin: 0, fontWeight: '600', fontSize: '0.9rem' }}>
                            {alerta.mensaje}
                        </p>
                    </div>
                )}

                {/* ── Sin inscripción ──────────────────────────────────── */}
                {!inscripcion && (
                    <div style={{
                        backgroundColor: 'white', borderRadius: '0.75rem',
                        padding: '2rem', textAlign: 'center', color: '#6b7280',
                    }}>
                        <p>Sin inscripción activa. No hay asistencias disponibles.</p>
                    </div>
                )}

                {/* ── Estadísticas ─────────────────────────────────────── */}
                {estadisticas && (
                    <div style={{
                        display: 'grid',
                        gridTemplateColumns: 'repeat(auto-fill, minmax(150px, 1fr))',
                        gap: '1rem',
                        marginBottom: '1.5rem',
                    }}>
                        {[
                            { label: 'Días registrados', valor: estadisticas.total, color: '#667eea' },
                            { label: 'Presentes', valor: estadisticas.presentes, color: '#16a34a' },
                            { label: 'Ausencias', valor: estadisticas.ausentes, color: '#dc2626' },
                            { label: 'Justificadas', valor: estadisticas.justificadas, color: '#f59e0b' },
                            { label: 'Tardanzas', valor: estadisticas.tardanzas, color: '#3b82f6' },
                            { label: '% Inasistencia', valor: `${estadisticas.porcentajeInasistencias}%`, color: estadisticas.porcentajeInasistencias >= 20 ? '#dc2626' : estadisticas.porcentajeInasistencias >= 10 ? '#f59e0b' : '#16a34a' },
                        ].map(({ label, valor, color }) => (
                            <div key={label} style={{
                                backgroundColor: 'white',
                                borderRadius: '0.75rem',
                                padding: '1rem',
                                textAlign: 'center',
                                boxShadow: '0 1px 4px rgba(0,0,0,0.07)',
                                border: '1px solid #e5e7eb',
                            }}>
                                <p style={{ margin: 0, fontSize: '1.75rem', fontWeight: '700', color }}>
                                    {valor}
                                </p>
                                <p style={{ margin: '0.25rem 0 0', fontSize: '0.75rem', color: '#6b7280' }}>
                                    {label}
                                </p>
                            </div>
                        ))}
                    </div>
                )}

                {/* ── Sin registros ────────────────────────────────────── */}
                {inscripcion && (asistencias?.length ?? 0) === 0 && (
                    <div style={{
                        backgroundColor: 'white', borderRadius: '0.75rem',
                        padding: '3rem', textAlign: 'center', color: '#6b7280',
                        boxShadow: '0 1px 4px rgba(0,0,0,0.08)',
                    }}>
                        <p style={{ fontSize: '2.5rem', margin: '0 0 1rem' }}>📅</p>
                        <p style={{ fontSize: '1.125rem', fontWeight: '500' }}>
                            Aún no hay asistencias registradas.
                        </p>
                    </div>
                )}

                {/* ── Por mes ──────────────────────────────────────────── */}
                {mesesOrdenados.map((key) => {
                    const items = porMes[key];
                    const [anio, mes] = key.split('-');
                    const label = `${MESES_ES[parseInt(mes)]} ${anio}`;

                    return (
                        <div key={key} style={{
                            backgroundColor: 'white',
                            borderRadius: '0.75rem',
                            marginBottom: '1.25rem',
                            boxShadow: '0 1px 4px rgba(0,0,0,0.08)',
                            border: '1px solid #e5e7eb',
                            overflow: 'hidden',
                        }}>
                            <div style={{
                                padding: '0.875rem 1.25rem',
                                background: 'linear-gradient(90deg, #667eea 0%, #764ba2 100%)',
                            }}>
                                <h3 style={{ margin: 0, color: 'white', fontSize: '1rem', fontWeight: '700' }}>
                                    {label}
                                </h3>
                            </div>

                            <div style={{ overflowX: 'auto' }}>
                                <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.875rem' }}>
                                    <thead>
                                        <tr style={{ backgroundColor: '#f8fafc' }}>
                                            <th style={{ padding: '0.625rem 1.25rem', textAlign: 'left', color: '#374151', fontWeight: '600', borderBottom: '1px solid #e5e7eb' }}>Fecha</th>
                                            <th style={{ padding: '0.625rem 1.25rem', textAlign: 'center', color: '#374151', fontWeight: '600', borderBottom: '1px solid #e5e7eb' }}>Estado</th>
                                            <th style={{ padding: '0.625rem 1.25rem', textAlign: 'left', color: '#374151', fontWeight: '600', borderBottom: '1px solid #e5e7eb' }}>Observaciones</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {items.map((item, i) => {
                                            const cfg = ESTADO_CONFIG[item.estado] ?? { label: item.estado, bg: '#f3f4f6', text: '#374151', icon: '?' };
                                            const fecha = new Date(item.fecha);
                                            const fechaStr = fecha.toLocaleDateString('es-AR', {
                                                weekday: 'short', day: '2-digit', month: 'short',
                                            });
                                            return (
                                                <tr key={i} style={{ borderBottom: '1px solid #f3f4f6' }}>
                                                    <td style={{ padding: '0.75rem 1.25rem', color: '#1f2937', fontWeight: '500' }}>
                                                        {fechaStr}
                                                    </td>
                                                    <td style={{ padding: '0.75rem 1.25rem', textAlign: 'center' }}>
                                                        <span style={{
                                                            display: 'inline-flex', alignItems: 'center', gap: '0.35rem',
                                                            padding: '0.3rem 0.75rem',
                                                            backgroundColor: cfg.bg, color: cfg.text,
                                                            borderRadius: '9999px', fontWeight: '600',
                                                            fontSize: '0.8rem', whiteSpace: 'nowrap',
                                                        }}>
                                                            {cfg.icon} {cfg.label}
                                                        </span>
                                                    </td>
                                                    <td style={{ padding: '0.75rem 1.25rem', color: '#6b7280', fontStyle: item.observaciones ? 'normal' : 'italic' }}>
                                                        {item.observaciones ?? '—'}
                                                    </td>
                                                </tr>
                                            );
                                        })}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    );
                })}
            </main>
        </div>
    );
}
