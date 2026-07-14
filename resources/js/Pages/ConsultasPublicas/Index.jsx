import { router, usePage } from '@inertiajs/react';
import Layout from '@/Components/Layout';

export default function Index() {
    const { consultas, pendientes, flash } = usePage().props;
    const items = consultas?.data ?? [];

    const atender = (id) => {
        router.post(`/consultas-publicas/${id}/atender`, {}, { preserveScroll: true });
    };

    return (
        <Layout titulo="Consultas del sitio">
            <div style={{ maxWidth: '1000px', margin: '0 auto', padding: '1.5rem' }}>

                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
                    <div>
                        <h1 style={{ fontSize: '1.5rem', fontWeight: '700', color: '#1f2937', margin: 0 }}>
                            💬 Consultas del sitio
                        </h1>
                        <p style={{ color: '#6b7280', fontSize: '0.875rem', marginTop: '0.25rem' }}>
                            Mensajes recibidos desde el mensajero de admisiones de la landing pública
                        </p>
                    </div>
                    {pendientes > 0 && (
                        <span style={{ backgroundColor: '#fee2e2', color: '#991b1b', fontWeight: '700', fontSize: '0.8rem', padding: '0.4rem 0.9rem', borderRadius: '999px' }}>
                            {pendientes} pendiente{pendientes === 1 ? '' : 's'}
                        </span>
                    )}
                </div>

                {flash?.success && (
                    <div style={{ backgroundColor: '#dcfce7', border: '1px solid #86efac', borderRadius: '0.5rem', padding: '0.875rem 1rem', marginBottom: '1rem', color: '#166534', fontSize: '0.875rem' }}>
                        ✓ {flash.success}
                    </div>
                )}

                {items.length === 0 && (
                    <div style={{ textAlign: 'center', padding: '3rem 1rem', color: '#9ca3af', backgroundColor: 'white', borderRadius: '0.75rem', border: '1px solid #e5e7eb' }}>
                        Todavía no llegaron consultas desde la landing.
                    </div>
                )}

                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                    {items.map((c) => (
                        <div
                            key={c.id}
                            style={{
                                backgroundColor: 'white', borderRadius: '0.75rem', border: '1px solid #e5e7eb',
                                padding: '1.1rem 1.25rem', boxShadow: '0 1px 3px rgba(0,0,0,0.04)',
                            }}
                        >
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '1rem', flexWrap: 'wrap' }}>
                                <div>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.2rem' }}>
                                        <strong style={{ color: '#1f2937', fontSize: '0.95rem' }}>{c.nombre}</strong>
                                        {c.motivo && (
                                            <span style={{ fontSize: '0.72rem', color: '#2452D9', backgroundColor: '#e7edfd', padding: '2px 9px', borderRadius: '999px', fontWeight: '700' }}>
                                                {c.motivo}
                                            </span>
                                        )}
                                        <span style={{
                                            fontSize: '0.72rem', fontWeight: '700', padding: '2px 9px', borderRadius: '999px',
                                            backgroundColor: c.estado === 'pendiente' ? '#fef3d9' : '#e4f7ee',
                                            color: c.estado === 'pendiente' ? '#b5790a' : '#1c8f62',
                                        }}>
                                            {c.estado === 'pendiente' ? 'Pendiente' : 'Atendida'}
                                        </span>
                                    </div>
                                    <div style={{ fontSize: '0.82rem', color: '#6b7280' }}>
                                        {c.email}{c.telefono ? ` · ${c.telefono}` : ''}
                                    </div>
                                </div>
                                <div style={{ fontSize: '0.78rem', color: '#9ca3af', whiteSpace: 'nowrap' }}>
                                    {new Date(c.created_at).toLocaleString('es-AR', { dateStyle: 'short', timeStyle: 'short' })}
                                </div>
                            </div>

                            <p style={{ margin: '0.75rem 0', color: '#374151', fontSize: '0.9rem', lineHeight: 1.5 }}>
                                {c.mensaje}
                            </p>

                            <div style={{ display: 'flex', gap: '0.6rem', flexWrap: 'wrap' }}>
                                <a
                                    href={`mailto:${c.email}`}
                                    style={{
                                        fontSize: '0.82rem', fontWeight: '700', color: '#2452D9',
                                        textDecoration: 'none', padding: '0.4rem 0.8rem', borderRadius: '0.5rem',
                                        border: '1.5px solid #dbe3f5',
                                    }}
                                >
                                    Responder por email
                                </a>
                                {c.estado === 'pendiente' && (
                                    <button
                                        onClick={() => atender(c.id)}
                                        style={{
                                            fontSize: '0.82rem', fontWeight: '700', color: 'white', backgroundColor: '#2FAE7A',
                                            border: 'none', padding: '0.4rem 0.8rem', borderRadius: '0.5rem', cursor: 'pointer',
                                        }}
                                    >
                                        Marcar como atendida
                                    </button>
                                )}
                                {c.estado === 'atendida' && c.atendido_por && (
                                    <span style={{ fontSize: '0.78rem', color: '#9ca3af', alignSelf: 'center' }}>
                                        Atendida por {c.atendido_por.name}
                                    </span>
                                )}
                            </div>
                        </div>
                    ))}
                </div>

                {/* Paginación simple */}
                {consultas?.links && consultas.links.length > 3 && (
                    <div style={{ display: 'flex', gap: '0.4rem', justifyContent: 'center', marginTop: '1.5rem', flexWrap: 'wrap' }}>
                        {consultas.links.map((link, i) => (
                            <button
                                key={i}
                                disabled={!link.url}
                                onClick={() => link.url && router.visit(link.url, { preserveScroll: true })}
                                dangerouslySetInnerHTML={{ __html: link.label }}
                                style={{
                                    fontSize: '0.8rem', padding: '0.4rem 0.7rem', borderRadius: '0.4rem',
                                    border: '1px solid #e5e7eb', cursor: link.url ? 'pointer' : 'default',
                                    backgroundColor: link.active ? '#2452D9' : 'white',
                                    color: link.active ? 'white' : '#374151',
                                }}
                            />
                        ))}
                    </div>
                )}
            </div>
        </Layout>
    );
}
