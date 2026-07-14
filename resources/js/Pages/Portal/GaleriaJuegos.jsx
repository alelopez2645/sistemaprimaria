import { Link, usePage } from '@inertiajs/react';

const TIPO_ICON  = { accion: '⚡', estrategia: '🧠', puzzle: '🧩' };
const TIPO_COLOR = {
    accion:     { bg: '#fee2e2', text: '#dc2626' },
    estrategia: { bg: '#dbeafe', text: '#1d4ed8' },
    puzzle:     { bg: '#f3e8ff', text: '#7c3aed' },
};

function LogroBadge({ logro, index }) {
    const iconos = ['🥇','🏆','⭐','🎖','🎯','🚀','💎','🌟'];
    return (
        <div title={logro.descripcion} style={{
            display: 'inline-flex', alignItems: 'center', gap: '0.3rem',
            backgroundColor: '#fef9c3', border: '1px solid #fde68a',
            borderRadius: '9999px', padding: '0.2rem 0.6rem',
            fontSize: '0.75rem', fontWeight: '600', color: '#92400e',
        }}>
            {iconos[index % iconos.length]} {logro.nombre}
        </div>
    );
}

export default function GaleriaJuegos() {
    const { tutor, alumno, seccion, juegos, records, sesiones, logros } = usePage().props;

    const portalBase = `/portal-familias/alumno/${alumno.id}`;
    const returnUrl  = encodeURIComponent(`${portalBase}/juegos`);

    return (
        <div style={{ minHeight: '100vh', backgroundColor: '#f3f4f6', fontFamily: 'system-ui, -apple-system, sans-serif' }}>

            {/* ── Header ── */}
            <header style={{
                background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                color: 'white', padding: '1.25rem 2rem',
                display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                boxShadow: '0 2px 8px rgba(0,0,0,0.15)',
            }}>
                <div>
                    <h1 style={{ fontSize: '1.375rem', fontWeight: '700', margin: 0 }}>
                        🎮 Zona de Juegos
                    </h1>
                    <p style={{ margin: '0.25rem 0 0', fontSize: '0.875rem', opacity: 0.9 }}>
                        {alumno.apellido}, {alumno.nombre}
                        {seccion && ` · ${seccion.grado}° ${seccion.division} – ${seccion.turno}`}
                    </p>
                </div>
                <Link
                    href="/portal-familias/dashboard"
                    style={{
                        backgroundColor: 'rgba(255,255,255,0.15)', color: 'white',
                        padding: '0.5rem 1.25rem', borderRadius: '0.5rem',
                        border: '1px solid rgba(255,255,255,0.3)',
                        textDecoration: 'none', fontWeight: '500', fontSize: '0.875rem',
                    }}
                >
                    ← Mi panel
                </Link>
            </header>

            <main style={{ maxWidth: '960px', margin: '2rem auto', padding: '0 1.5rem' }}>

                {/* ── Logros ── */}
                {(logros ?? []).length > 0 && (
                    <div style={{
                        backgroundColor: 'white', borderRadius: '0.75rem',
                        border: '1px solid #fde68a', padding: '0.875rem 1.25rem',
                        marginBottom: '1.5rem', display: 'flex', alignItems: 'center',
                        gap: '0.875rem', flexWrap: 'wrap',
                    }}>
                        <span style={{ fontSize: '0.8rem', fontWeight: '700', color: '#92400e', flexShrink: 0 }}>
                            🏆 Logros:
                        </span>
                        {logros.map((l, i) => <LogroBadge key={l.id} logro={l} index={i} />)}
                    </div>
                )}

                {/* ── Sin sección activa ── */}
                {!seccion && (
                    <div style={{
                        backgroundColor: 'white', borderRadius: '0.75rem',
                        border: '1px solid #e5e7eb', padding: '3rem', textAlign: 'center', color: '#6b7280',
                    }}>
                        <p style={{ fontSize: '2.5rem', margin: '0 0 0.75rem' }}>😴</p>
                        <p style={{ fontWeight: '600', fontSize: '1rem' }}>Sin inscripción activa.</p>
                        <p style={{ fontSize: '0.875rem', marginTop: '0.25rem' }}>
                            Contactá a la secretaría para verificar la inscripción.
                        </p>
                    </div>
                )}

                {/* ── Sin juegos habilitados ── */}
                {seccion && (juegos ?? []).length === 0 && (
                    <div style={{
                        backgroundColor: 'white', borderRadius: '0.75rem',
                        border: '1px solid #e5e7eb', padding: '3rem', textAlign: 'center', color: '#6b7280',
                    }}>
                        <p style={{ fontSize: '2.5rem', margin: '0 0 0.75rem' }}>🎮</p>
                        <p style={{ fontWeight: '600', fontSize: '1rem' }}>
                            Tu docente todavía no habilitó juegos para este grado.
                        </p>
                        <p style={{ fontSize: '0.875rem', marginTop: '0.25rem' }}>
                            Cuando habilite alguno, aparecerá acá.
                        </p>
                    </div>
                )}

                {/* ── Grid de juegos ── */}
                {(juegos ?? []).length > 0 && (
                    <>
                        <p style={{ fontSize: '0.8rem', color: '#6b7280', marginBottom: '0.875rem' }}>
                            {juegos.length} juego{juegos.length > 1 ? 's' : ''} disponible{juegos.length > 1 ? 's' : ''} para {seccion?.grado}° grado
                        </p>
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: '1rem' }}>
                            {juegos.map(juego => {
                                const tipoColor  = TIPO_COLOR[juego.tipo] ?? { bg: '#f3f4f6', text: '#374151' };
                                const record     = (records ?? {})[juego.id];
                                const partidas   = (sesiones ?? {})[juego.id] ?? 0;
                                const juegoUrl   = `/juegos/${juego.id}/jugar?alumno_id=${alumno.id}&returnUrl=${returnUrl}`;

                                return (
                                    <Link
                                        key={juego.id}
                                        href={juegoUrl}
                                        style={{ textDecoration: 'none' }}
                                    >
                                        <div style={{
                                            backgroundColor: 'white',
                                            borderRadius: '0.875rem',
                                            border: '1px solid #e5e7eb',
                                            overflow: 'hidden',
                                            boxShadow: '0 1px 3px rgba(0,0,0,0.06)',
                                            transition: 'transform 0.15s, box-shadow 0.15s',
                                            cursor: 'pointer',
                                        }}
                                            onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-3px)'; e.currentTarget.style.boxShadow = '0 6px 16px rgba(0,0,0,0.1)'; }}
                                            onMouseLeave={e => { e.currentTarget.style.transform = 'none'; e.currentTarget.style.boxShadow = '0 1px 3px rgba(0,0,0,0.06)'; }}
                                        >
                                            {/* Banner */}
                                            <div style={{
                                                background: 'linear-gradient(135deg, #667eea, #764ba2)',
                                                padding: '1.5rem', textAlign: 'center', fontSize: '2.75rem',
                                            }}>
                                                {TIPO_ICON[juego.tipo] ?? '🎯'}
                                            </div>

                                            {/* Info */}
                                            <div style={{ padding: '0.875rem' }}>
                                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '0.5rem', marginBottom: '0.375rem' }}>
                                                    <p style={{ fontWeight: '700', fontSize: '0.875rem', color: '#111827', margin: 0, lineHeight: 1.3 }}>
                                                        {juego.nombre}
                                                    </p>
                                                    <span style={{
                                                        flexShrink: 0, fontSize: '0.65rem', fontWeight: '700',
                                                        padding: '0.15rem 0.5rem', borderRadius: '9999px',
                                                        backgroundColor: tipoColor.bg, color: tipoColor.text,
                                                    }}>
                                                        {juego.tipo}
                                                    </span>
                                                </div>
                                                <p style={{ fontSize: '0.75rem', color: '#9ca3af', margin: '0 0 0.625rem', lineHeight: 1.4 }}>
                                                    {juego.descripcion}
                                                </p>

                                                {/* Stats */}
                                                <div style={{ display: 'flex', gap: '0.875rem', fontSize: '0.75rem' }}>
                                                    {record !== undefined && (
                                                        <span style={{ color: '#7c3aed', fontWeight: '600' }}>
                                                            🏅 {record} pts
                                                        </span>
                                                    )}
                                                    {partidas > 0 && (
                                                        <span style={{ color: '#6b7280' }}>
                                                            {partidas} partida{partidas > 1 ? 's' : ''}
                                                        </span>
                                                    )}
                                                    {!record && partidas === 0 && (
                                                        <span style={{ color: '#9ca3af' }}>¡Primer juego!</span>
                                                    )}
                                                </div>
                                            </div>

                                            {/* CTA */}
                                            <div style={{ padding: '0 0.875rem 0.875rem' }}>
                                                <div style={{
                                                    backgroundColor: '#4f46e5', color: 'white',
                                                    borderRadius: '0.5rem', padding: '0.5rem',
                                                    textAlign: 'center', fontSize: '0.8rem', fontWeight: '600',
                                                }}>
                                                    ▶ Jugar
                                                </div>
                                            </div>
                                        </div>
                                    </Link>
                                );
                            })}
                        </div>
                    </>
                )}
            </main>
        </div>
    );
}
