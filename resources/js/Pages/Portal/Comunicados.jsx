import { useState } from 'react';
import { Link, router, usePage } from '@inertiajs/react';

const TIPO_CONFIG = {
    circular: { label: 'Circular', bg: '#dbeafe', text: '#1d4ed8', icon: '📋', border: '#93c5fd' },
    aviso:    { label: 'Aviso',    bg: '#fef9c3', text: '#a16207', icon: '📌', border: '#fcd34d' },
    urgente:  { label: 'Urgente',  bg: '#fee2e2', text: '#dc2626', icon: '🚨', border: '#fca5a5' },
};

function ComunicadoCard({ comunicado, alumnos, onConfirmar }) {
    const [expanded, setExpanded] = useState(comunicado.tipo === 'urgente');
    const tipo = TIPO_CONFIG[comunicado.tipo] ?? TIPO_CONFIG.circular;

    const confirmado = comunicado.confirmado_completo;
    const pendientes = comunicado.alumno_ids_pendientes ?? [];

    // Alumnos que aún necesitan confirmación
    const alumnosPendientes = alumnos.filter(a => pendientes.includes(a.id));

    const publicadoAt = new Date(comunicado.publicado_at).toLocaleDateString('es-AR', {
        day: '2-digit', month: 'long', year: 'numeric',
    });

    return (
        <div style={{
            backgroundColor: 'white',
            borderRadius: '0.75rem',
            border: `1px solid ${comunicado.tipo === 'urgente' && !confirmado ? '#fca5a5' : '#e5e7eb'}`,
            overflow: 'hidden',
            boxShadow: comunicado.tipo === 'urgente' && !confirmado
                ? '0 0 0 2px rgba(252,165,165,0.3)'
                : '0 1px 3px rgba(0,0,0,0.06)',
        }}>
            {/* ── Cabecera ─── */}
            <div
                style={{ padding: '1rem 1.25rem', cursor: 'pointer', userSelect: 'none' }}
                onClick={() => setExpanded(v => !v)}
            >
                <div style={{ display: 'flex', alignItems: 'flex-start', gap: '0.75rem' }}>
                    <span style={{
                        flexShrink: 0,
                        backgroundColor: tipo.bg, color: tipo.text,
                        padding: '0.2rem 0.6rem', borderRadius: '9999px',
                        fontSize: '0.7rem', fontWeight: '700', marginTop: '0.15rem',
                    }}>
                        {tipo.icon} {tipo.label}
                    </span>
                    <div style={{ flex: 1, minWidth: 0 }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.5rem' }}>
                            <h3 style={{ fontSize: '0.9375rem', fontWeight: '600', color: '#111827', margin: 0, flex: 1 }}>
                                {comunicado.titulo}
                            </h3>
                            {confirmado ? (
                                <span style={{ flexShrink: 0, backgroundColor: '#dcfce7', color: '#16a34a', padding: '0.2rem 0.65rem', borderRadius: '9999px', fontSize: '0.7rem', fontWeight: '700' }}>
                                    ✓ Confirmado
                                </span>
                            ) : (
                                <span style={{ flexShrink: 0, backgroundColor: '#fef9c3', color: '#92400e', padding: '0.2rem 0.65rem', borderRadius: '9999px', fontSize: '0.7rem', fontWeight: '700' }}>
                                    ⏳ Pendiente
                                </span>
                            )}
                        </div>
                        <p style={{ fontSize: '0.775rem', color: '#9ca3af', margin: '0.2rem 0 0' }}>
                            {publicadoAt}
                        </p>
                    </div>
                    <span style={{ flexShrink: 0, fontSize: '0.8rem', color: '#9ca3af', marginTop: '0.125rem', transform: expanded ? 'rotate(90deg)' : 'none', transition: 'transform 0.15s' }}>
                        ›
                    </span>
                </div>
            </div>

            {/* ── Cuerpo expandible ─── */}
            {expanded && (
                <div style={{ borderTop: '1px solid #f3f4f6' }}>
                    <div style={{ padding: '1rem 1.25rem' }}>
                        <p style={{ fontSize: '0.875rem', lineHeight: '1.7', color: '#374151', margin: 0, whiteSpace: 'pre-wrap' }}>
                            {comunicado.cuerpo}
                        </p>
                    </div>

                    {/* Adjunto */}
                    {comunicado.adjunto_path && (
                        <div style={{ padding: '0.625rem 1.25rem', borderTop: '1px solid #f3f4f6' }}>
                            <a
                                href={`/comunicados/${comunicado.id}/descargar-adjunto`}
                                style={{ fontSize: '0.8rem', color: '#4f46e5', textDecoration: 'none', display: 'inline-flex', alignItems: 'center', gap: '0.375rem' }}
                            >
                                📎 Descargar adjunto
                            </a>
                        </div>
                    )}

                    {/* Confirmaciones pendientes */}
                    {comunicado.requiere_confirmacion && !confirmado && alumnosPendientes.length > 0 && (
                        <div style={{ margin: '0 1.25rem 1.25rem', backgroundColor: '#fffbeb', borderRadius: '0.5rem', border: '1px solid #fde68a', padding: '0.875rem 1rem' }}>
                            <p style={{ fontSize: '0.8rem', fontWeight: '600', color: '#92400e', margin: '0 0 0.625rem' }}>
                                ✍ Confirmá la lectura por cada hijo:
                            </p>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                                {alumnosPendientes.map(alumno => (
                                    <div key={alumno.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.75rem' }}>
                                        <span style={{ fontSize: '0.8375rem', color: '#374151', fontWeight: '500' }}>
                                            📚 {alumno.apellido}, {alumno.nombre}
                                        </span>
                                        <button
                                            onClick={() => onConfirmar(comunicado.id, alumno.id)}
                                            style={{
                                                flexShrink: 0,
                                                padding: '0.375rem 0.875rem',
                                                backgroundColor: '#4f46e5', color: 'white',
                                                border: 'none', borderRadius: '0.375rem',
                                                fontSize: '0.775rem', fontWeight: '600', cursor: 'pointer',
                                            }}
                                        >
                                            ✓ Confirmar
                                        </button>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                    {/* Todo confirmado */}
                    {comunicado.requiere_confirmacion && confirmado && (
                        <div style={{ margin: '0 1.25rem 1.25rem', backgroundColor: '#f0fdf4', borderRadius: '0.5rem', border: '1px solid #86efac', padding: '0.625rem 1rem', fontSize: '0.8rem', color: '#166534' }}>
                            ✓ Leído y confirmado para todos tus hijos.
                        </div>
                    )}
                </div>
            )}
        </div>
    );
}

export default function Comunicados() {
    const { tutor, comunicados, alumnos, noLeidos, flash } = usePage().props;

    const [confirmando, setConfirmando] = useState(null);

    const handleConfirmar = (comunicadoId, alumnoId) => {
        setConfirmando(`${comunicadoId}-${alumnoId}`);
        router.post(
            `/portal-familias/comunicados/${comunicadoId}/confirmar-lectura`,
            { alumno_id: alumnoId },
            { onFinish: () => setConfirmando(null) }
        );
    };

    const urgentes    = comunicados?.filter(c => c.tipo === 'urgente' && !c.confirmado_completo) ?? [];
    const pendientes  = comunicados?.filter(c => c.tipo !== 'urgente' && !c.confirmado_completo) ?? [];
    const confirmados = comunicados?.filter(c => c.confirmado_completo) ?? [];

    return (
        <div style={{ minHeight: '100vh', backgroundColor: '#f3f4f6', fontFamily: 'system-ui, -apple-system, sans-serif' }}>

            {/* ── Header ─── */}
            <header style={{
                background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                color: 'white', padding: '1.25rem 2rem',
                display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                boxShadow: '0 2px 8px rgba(0,0,0,0.15)',
            }}>
                <div>
                    <h1 style={{ fontSize: '1.375rem', fontWeight: '700', margin: 0 }}>
                        📢 Comunicados de la escuela
                    </h1>
                    <p style={{ margin: '0.25rem 0 0', fontSize: '0.875rem', opacity: 0.9 }}>
                        {tutor?.apellido}, {tutor?.nombre}
                        {noLeidos > 0 && (
                            <span style={{ marginLeft: '0.5rem', backgroundColor: '#ef4444', padding: '0.1rem 0.5rem', borderRadius: '9999px', fontSize: '0.7rem', fontWeight: '700' }}>
                                {noLeidos} sin confirmar
                            </span>
                        )}
                    </p>
                </div>
                <Link
                    href="/portal-familias/dashboard"
                    style={{
                        backgroundColor: 'rgba(255,255,255,0.15)', color: 'white',
                        padding: '0.5rem 1.25rem', borderRadius: '0.5rem',
                        border: '1px solid rgba(255,255,255,0.3)', textDecoration: 'none',
                        fontWeight: '500', fontSize: '0.875rem',
                    }}
                >
                    ← Mi panel
                </Link>
            </header>

            {/* ── Main ─── */}
            <main style={{ maxWidth: '760px', margin: '2rem auto', padding: '0 1.5rem' }}>

                {flash?.success && (
                    <div style={{ backgroundColor: '#dcfce7', border: '1px solid #86efac', borderRadius: '0.5rem', padding: '0.75rem 1rem', marginBottom: '1rem', color: '#166534', fontSize: '0.875rem' }}>
                        ✓ {flash.success}
                    </div>
                )}

                {/* Sin comunicados */}
                {comunicados?.length === 0 && (
                    <div style={{ backgroundColor: 'white', borderRadius: '0.75rem', padding: '3rem', textAlign: 'center', color: '#6b7280', border: '1px solid #e5e7eb' }}>
                        <p style={{ fontSize: '2.5rem', margin: '0 0 0.75rem' }}>📭</p>
                        <p style={{ fontWeight: '500', fontSize: '1rem' }}>No hay comunicados publicados.</p>
                        <p style={{ fontSize: '0.875rem' }}>Cuando la escuela envíe una circular, aparecerá acá.</p>
                    </div>
                )}

                {/* Urgentes primero */}
                {urgentes.length > 0 && (
                    <section style={{ marginBottom: '1.5rem' }}>
                        <h2 style={{ fontSize: '0.8rem', fontWeight: '700', color: '#dc2626', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '0.75rem', display: 'flex', alignItems: 'center', gap: '0.375rem' }}>
                            🚨 Urgentes sin confirmar
                        </h2>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                            {urgentes.map(c => <ComunicadoCard key={c.id} comunicado={c} alumnos={alumnos ?? []} onConfirmar={handleConfirmar} />)}
                        </div>
                    </section>
                )}

                {/* Pendientes */}
                {pendientes.length > 0 && (
                    <section style={{ marginBottom: '1.5rem' }}>
                        <h2 style={{ fontSize: '0.8rem', fontWeight: '600', color: '#a16207', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '0.75rem' }}>
                            ⏳ Pendientes de confirmación
                        </h2>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                            {pendientes.map(c => <ComunicadoCard key={c.id} comunicado={c} alumnos={alumnos ?? []} onConfirmar={handleConfirmar} />)}
                        </div>
                    </section>
                )}

                {/* Confirmados */}
                {confirmados.length > 0 && (
                    <section>
                        <h2 style={{ fontSize: '0.8rem', fontWeight: '600', color: '#16a34a', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '0.75rem' }}>
                            ✓ Confirmados
                        </h2>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                            {confirmados.map(c => <ComunicadoCard key={c.id} comunicado={c} alumnos={alumnos ?? []} onConfirmar={handleConfirmar} />)}
                        </div>
                    </section>
                )}
            </main>
        </div>
    );
}
