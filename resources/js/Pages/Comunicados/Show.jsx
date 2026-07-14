import { Link, usePage } from '@inertiajs/react';
import Layout from '@/Components/Layout';

const TIPO_CONFIG = {
    circular: { label: 'Circular', bg: '#dbeafe', text: '#1d4ed8', icon: '📋' },
    aviso:    { label: 'Aviso',    bg: '#fef9c3', text: '#a16207', icon: '📌' },
    urgente:  { label: 'Urgente',  bg: '#fee2e2', text: '#dc2626', icon: '🚨' },
};

export default function Show() {
    const { comunicado, confirmaciones, totalDestinatarios, totalConfirmados } = usePage().props;

    const tipo     = TIPO_CONFIG[comunicado?.tipo] ?? TIPO_CONFIG.circular;
    const pct      = totalDestinatarios > 0 ? Math.round((totalConfirmados / totalDestinatarios) * 100) : 0;
    const publicado = comunicado?.publicado_at
        ? new Date(comunicado.publicado_at).toLocaleDateString('es-AR', { day: '2-digit', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit' })
        : null;

    return (
        <Layout titulo="Detalle del comunicado">
            <div style={{ maxWidth: '920px', margin: '0 auto', padding: '1.5rem' }}>

                {/* Back */}
                <Link href="/comunicados" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.375rem', color: '#6b7280', textDecoration: 'none', fontSize: '0.875rem', marginBottom: '1.25rem' }}>
                    ← Volver a comunicados
                </Link>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 280px', gap: '1.25rem', alignItems: 'start' }}>

                    {/* ── Panel principal ─── */}
                    <div>
                        <div style={{ backgroundColor: 'white', borderRadius: '0.75rem', border: '1px solid #e5e7eb', overflow: 'hidden', marginBottom: '1rem' }}>
                            {/* Cabecera */}
                            <div style={{ padding: '1.25rem 1.5rem', borderBottom: '1px solid #f3f4f6' }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.75rem' }}>
                                    <span style={{ backgroundColor: tipo.bg, color: tipo.text, padding: '0.25rem 0.75rem', borderRadius: '9999px', fontSize: '0.75rem', fontWeight: '600' }}>
                                        {tipo.icon} {tipo.label}
                                    </span>
                                    <span style={{ fontSize: '0.8rem', color: '#9ca3af' }}>
                                        {publicado ? `Publicado: ${publicado}` : '⏳ Borrador'}
                                    </span>
                                </div>
                                <h1 style={{ fontSize: '1.25rem', fontWeight: '700', color: '#111827', margin: '0 0 0.5rem' }}>
                                    {comunicado?.titulo}
                                </h1>
                                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '1rem', fontSize: '0.8rem', color: '#6b7280' }}>
                                    <span>👤 {comunicado?.autor?.apellido}, {comunicado?.autor?.nombre}</span>
                                    <span>
                                        🎯&nbsp;
                                        {comunicado?.alcance === 'institucional' && 'Toda la institución'}
                                        {comunicado?.alcance === 'grado' && `${comunicado.grado_alcance}° grado`}
                                        {comunicado?.alcance === 'seccion' && comunicado?.seccion && `${comunicado.seccion.grado}° ${comunicado.seccion.division} – ${comunicado.seccion.turno}`}
                                    </span>
                                </div>
                            </div>

                            {/* Cuerpo */}
                            <div style={{ padding: '1.25rem 1.5rem' }}>
                                <p style={{ fontSize: '0.875rem', lineHeight: '1.7', color: '#374151', margin: 0, whiteSpace: 'pre-wrap' }}>
                                    {comunicado?.cuerpo}
                                </p>
                            </div>

                            {/* Adjunto */}
                            {comunicado?.adjunto_path && (
                                <div style={{ padding: '1rem 1.5rem', borderTop: '1px solid #f3f4f6', backgroundColor: '#f9fafb' }}>
                                    <a
                                        href={`/comunicados/${comunicado.id}/descargar-adjunto`}
                                        style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', color: '#4f46e5', textDecoration: 'none', fontSize: '0.875rem', fontWeight: '500' }}
                                    >
                                        📎 Descargar adjunto PDF
                                    </a>
                                </div>
                            )}
                        </div>

                        {/* ── Tabla de confirmaciones ─── */}
                        {comunicado?.requiere_confirmacion && (
                            <div style={{ backgroundColor: 'white', borderRadius: '0.75rem', border: '1px solid #e5e7eb', overflow: 'hidden' }}>
                                <div style={{ padding: '1rem 1.5rem', borderBottom: '1px solid #f3f4f6', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                    <h2 style={{ fontSize: '0.9375rem', fontWeight: '600', color: '#111827', margin: 0 }}>
                                        ✓ Confirmaciones de lectura
                                    </h2>
                                    <span style={{ fontSize: '0.8rem', color: '#6b7280' }}>
                                        {totalConfirmados} de {totalDestinatarios} tutores aprox.
                                    </span>
                                </div>

                                {confirmaciones?.length === 0 ? (
                                    <div style={{ padding: '2rem', textAlign: 'center', color: '#9ca3af', fontSize: '0.875rem' }}>
                                        Aún no hay confirmaciones.
                                    </div>
                                ) : (
                                    <div style={{ overflowX: 'auto' }}>
                                        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.8375rem' }}>
                                            <thead>
                                                <tr style={{ backgroundColor: '#f9fafb', borderBottom: '1px solid #e5e7eb' }}>
                                                    <th style={{ padding: '0.625rem 1.25rem', textAlign: 'left', fontWeight: '600', color: '#374151' }}>Tutor</th>
                                                    <th style={{ padding: '0.625rem 1.25rem', textAlign: 'left', fontWeight: '600', color: '#374151' }}>Alumno</th>
                                                    <th style={{ padding: '0.625rem 1.25rem', textAlign: 'left', fontWeight: '600', color: '#374151' }}>Fecha y hora</th>
                                                    <th style={{ padding: '0.625rem 1.25rem', textAlign: 'left', fontWeight: '600', color: '#374151' }}>IP</th>
                                                </tr>
                                            </thead>
                                            <tbody>
                                                {confirmaciones.map((conf) => (
                                                    <tr key={conf.id} style={{ borderBottom: '1px solid #f3f4f6' }}>
                                                        <td style={{ padding: '0.625rem 1.25rem', color: '#111827' }}>
                                                            {conf.tutor?.apellido}, {conf.tutor?.nombre}
                                                        </td>
                                                        <td style={{ padding: '0.625rem 1.25rem', color: '#374151' }}>
                                                            {conf.alumno?.apellido}, {conf.alumno?.nombre}
                                                        </td>
                                                        <td style={{ padding: '0.625rem 1.25rem', color: '#6b7280' }}>
                                                            {new Date(conf.confirmado_at).toLocaleDateString('es-AR', {
                                                                day: '2-digit', month: '2-digit', year: 'numeric',
                                                                hour: '2-digit', minute: '2-digit',
                                                            })}
                                                        </td>
                                                        <td style={{ padding: '0.625rem 1.25rem', color: '#9ca3af', fontFamily: 'monospace', fontSize: '0.75rem' }}>
                                                            {conf.ip ?? '—'}
                                                        </td>
                                                    </tr>
                                                ))}
                                            </tbody>
                                        </table>
                                    </div>
                                )}
                            </div>
                        )}
                    </div>

                    {/* ── Panel lateral: estado ─── */}
                    <div>
                        {comunicado?.requiere_confirmacion && (
                            <div style={{ backgroundColor: 'white', borderRadius: '0.75rem', border: '1px solid #e5e7eb', padding: '1.25rem', marginBottom: '1rem' }}>
                                <h3 style={{ fontSize: '0.875rem', fontWeight: '600', color: '#374151', margin: '0 0 1rem' }}>
                                    Estado de lectura
                                </h3>
                                {/* Barra de progreso */}
                                <div style={{ marginBottom: '0.75rem' }}>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem', color: '#6b7280', marginBottom: '0.375rem' }}>
                                        <span>{totalConfirmados} confirmados</span>
                                        <span>{pct}%</span>
                                    </div>
                                    <div style={{ backgroundColor: '#e5e7eb', borderRadius: '9999px', height: '8px', overflow: 'hidden' }}>
                                        <div style={{ height: '100%', width: `${pct}%`, backgroundColor: pct >= 80 ? '#22c55e' : pct >= 40 ? '#f59e0b' : '#ef4444', borderRadius: '9999px', transition: 'width 0.3s' }} />
                                    </div>
                                </div>
                                <p style={{ fontSize: '0.75rem', color: '#9ca3af', margin: 0 }}>
                                    ~{totalDestinatarios} tutores destinatarios estimados
                                </p>
                            </div>
                        )}

                        <div style={{ backgroundColor: 'white', borderRadius: '0.75rem', border: '1px solid #e5e7eb', padding: '1.25rem' }}>
                            <h3 style={{ fontSize: '0.875rem', fontWeight: '600', color: '#374151', margin: '0 0 0.875rem' }}>Información</h3>
                            <dl style={{ margin: 0, display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                                {[
                                    ['Tipo', `${tipo.icon} ${tipo.label}`],
                                    ['Requiere confirmación', comunicado?.requiere_confirmacion ? 'Sí' : 'No'],
                                    ['Adjunto', comunicado?.adjunto_path ? '📎 Sí' : 'No'],
                                    ['Creado', new Date(comunicado?.created_at).toLocaleDateString('es-AR')],
                                ].map(([k, v]) => (
                                    <div key={k}>
                                        <dt style={{ fontSize: '0.7rem', color: '#9ca3af', fontWeight: '600', textTransform: 'uppercase' }}>{k}</dt>
                                        <dd style={{ fontSize: '0.8375rem', color: '#374151', margin: 0 }}>{v}</dd>
                                    </div>
                                ))}
                            </dl>
                        </div>
                    </div>
                </div>
            </div>
        </Layout>
    );
}
