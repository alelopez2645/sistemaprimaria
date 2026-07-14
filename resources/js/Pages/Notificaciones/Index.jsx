import { useState } from 'react';
import { Link, router, usePage } from '@inertiajs/react';
import Layout from '../../Components/Layout';

export default function Index() {
    const { enviadas, recibidas, puedeEnviarATodos } = usePage().props;
    const [respondiendoId, setRespondiendoId] = useState(null);

    const tipo = {
        informacion: { bg: '#dbeafe', color: '#1e40af', icon: 'ℹ️' },
        alerta:      { bg: '#fef3c7', color: '#92400e', icon: '⚠️' },
        urgente:     { bg: '#fee2e2', color: '#991b1b', icon: '🚨' },
    };

    const marcarLeida = (id) => router.post(`/notificaciones/${id}/leer`);

    const irAUrl = (url) => {
        if (!url) return;
        router.get(url, {}, { preserveState: true, preserveScroll: true });
    };

    // Laravel devuelve las etiquetas Anterior/Siguiente como claves de traduccion
    // cuando no hay archivo de idioma en español cargado; se traducen aca.
    const traducirEtiquetaPaginacion = (label) => {
        if (label.includes('pagination.previous') || label === '&laquo; Previous') return '« Anterior';
        if (label.includes('pagination.next') || label === 'Next &raquo;') return 'Siguiente »';
        return label;
    };

    return (
        <Layout titulo="Notificaciones">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem', flexWrap: 'wrap', gap: '0.75rem' }}>
                <h2 style={{ margin: 0, fontSize: '1.25rem', fontWeight: '700', color: '#1f2937' }}>Notificaciones</h2>
                <div style={{ display: 'flex', gap: '0.5rem' }}>
                    <a href="/notificaciones/exportar/excel" style={{ backgroundColor: '#16a34a', color: 'white', padding: '0.5rem 1rem', borderRadius: '0.5rem', textDecoration: 'none', fontWeight: '600', fontSize: '0.8125rem', display: 'inline-flex', alignItems: 'center', gap: '0.375rem' }}>⬇ Excel</a>
                    <a href="/notificaciones/exportar/pdf" style={{ backgroundColor: '#dc2626', color: 'white', padding: '0.5rem 1rem', borderRadius: '0.5rem', textDecoration: 'none', fontWeight: '600', fontSize: '0.8125rem', display: 'inline-flex', alignItems: 'center', gap: '0.375rem' }}>⬇ PDF</a>
                    <Link href="/notificaciones/crear" style={{ backgroundColor: '#2563eb', color: 'white', padding: '0.5rem 1.25rem', borderRadius: '0.5rem', textDecoration: 'none', fontWeight: '600', fontSize: '0.875rem' }}>
                        Nueva notificacion
                    </Link>
                </div>
            </div>

            <SeccionNotificaciones
                titulo="Enviadas"
                icono="📤"
                pagina={enviadas}
                esRecibida={false}
                tipo={tipo}
                irAUrl={irAUrl}
                traducirEtiquetaPaginacion={traducirEtiquetaPaginacion}
                marcarLeida={marcarLeida}
                respondiendoId={respondiendoId}
                setRespondiendoId={setRespondiendoId}
                mensajeVacio="No enviaste notificaciones todavia."
            />

            <div style={{ marginTop: '2rem' }}>
                <SeccionNotificaciones
                    titulo="Recibidas"
                    icono="📥"
                    pagina={recibidas}
                    esRecibida={true}
                    tipo={tipo}
                    irAUrl={irAUrl}
                    traducirEtiquetaPaginacion={traducirEtiquetaPaginacion}
                    marcarLeida={marcarLeida}
                    respondiendoId={respondiendoId}
                    setRespondiendoId={setRespondiendoId}
                    mensajeVacio="No tenes notificaciones recibidas."
                />
            </div>

            {!puedeEnviarATodos && (
                <p style={{ marginTop: '1.5rem', fontSize: '0.75rem', color: '#9ca3af' }}>Como personal, solo podés enviar notificaciones a Dirección o Secretaría.</p>
            )}
        </Layout>
    );
}

function SeccionNotificaciones({ titulo, icono, pagina, esRecibida, tipo, irAUrl, traducirEtiquetaPaginacion, marcarLeida, respondiendoId, setRespondiendoId, mensajeVacio }) {
    return (
        <div>
            <h3 style={{ margin: '0 0 0.75rem', fontSize: '0.9375rem', fontWeight: '700', color: '#374151', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <span>{icono}</span> {titulo}
                <span style={{ fontWeight: '500', color: '#9ca3af', fontSize: '0.8125rem' }}>({pagina.total})</span>
            </h3>

            <div style={{ maxWidth: '760px', display: 'grid', gap: '0.75rem' }}>
                {pagina.data.map(notif => {
                    const t = tipo[notif.tipo] || tipo.informacion;
                    const leida = !!notif.leida_at;
                    return (
                        <div key={notif.id} style={{
                            backgroundColor: leida || !esRecibida ? 'white' : '#eff6ff',
                            border: `1px solid ${leida || !esRecibida ? '#e5e7eb' : '#bfdbfe'}`,
                            borderLeft: `4px solid ${leida || !esRecibida ? '#e5e7eb' : '#2563eb'}`,
                            borderRadius: '0.75rem',
                            padding: '1.25rem',
                        }}>
                            <div style={{ display: 'flex', gap: '1rem' }}>
                                <span style={{ fontSize: '1.5rem', flexShrink: 0 }}>{t.icon}</span>
                                <div style={{ flex: 1, minWidth: 0 }}>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.5rem', gap: '0.5rem' }}>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.625rem', flexWrap: 'wrap' }}>
                                            <span style={{ fontWeight: leida ? '500' : '700', color: '#111827' }}>{notif.titulo}</span>
                                            <span style={{ backgroundColor: t.bg, color: t.color, padding: '0.15rem 0.5rem', borderRadius: '0.25rem', fontSize: '0.7rem', fontWeight: '700' }}>{notif.tipo}</span>
                                        </div>
                                        {esRecibida && !leida && (
                                            <button onClick={() => marcarLeida(notif.id)} style={{ backgroundColor: '#2563eb', color: 'white', padding: '0.2rem 0.625rem', borderRadius: '0.25rem', border: 'none', cursor: 'pointer', fontSize: '0.7rem', fontWeight: '600', whiteSpace: 'nowrap', flexShrink: 0 }}>
                                                Marcar leida
                                            </button>
                                        )}
                                    </div>
                                    <p style={{ margin: '0 0 0.625rem', color: '#374151', lineHeight: 1.6, fontSize: '0.875rem', whiteSpace: 'pre-wrap' }}>{notif.mensaje}</p>

                                    {notif.tiene_archivo && (
                                        <a href={`/notificaciones/${notif.id}/documento`} target="_blank" rel="noopener noreferrer"
                                           style={{ display: 'inline-flex', alignItems: 'center', gap: '0.375rem', backgroundColor: '#f3f4f6', color: '#374151', padding: '0.3rem 0.75rem', borderRadius: '0.375rem', textDecoration: 'none', fontSize: '0.8125rem', marginBottom: '0.625rem' }}>
                                            📎 {notif.archivo_nombre}
                                        </a>
                                    )}

                                    <p style={{ margin: 0, fontSize: '0.75rem', color: '#9ca3af' }}>
                                        {esRecibida
                                            ? <>De: {notif.emisor?.name || 'Sistema'}{notif.emisor?.role ? ` (${notif.emisor.role.nombre})` : ''}</>
                                            : <>Para: {notif.receptor?.name}{notif.receptor?.role ? ` (${notif.receptor.role.nombre})` : ''}</>
                                        }
                                        {' · '}{new Date(notif.created_at).toLocaleString('es-AR')}
                                        {esRecibida && leida && <span style={{ marginLeft: '0.5rem' }}>✓ Leida</span>}
                                    </p>

                                    {esRecibida && notif.emisor_id && (
                                        <div style={{ marginTop: '0.75rem' }}>
                                            {respondiendoId === notif.id ? (
                                                <RespuestaForm notif={notif} onCancelar={() => setRespondiendoId(null)} />
                                            ) : (
                                                <button onClick={() => setRespondiendoId(notif.id)} style={{ backgroundColor: '#e0e7ff', color: '#3730a3', border: 'none', padding: '0.3rem 0.75rem', borderRadius: '0.375rem', cursor: 'pointer', fontSize: '0.75rem', fontWeight: '600' }}>
                                                    ↩ Responder
                                                </button>
                                            )}
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>
                    );
                })}

                {pagina.data.length === 0 && (
                    <div style={{ backgroundColor: 'white', padding: '2rem', borderRadius: '0.75rem', textAlign: 'center', color: '#9ca3af', boxShadow: '0 1px 4px rgba(0,0,0,0.06)' }}>
                        <p style={{ fontSize: '2rem', margin: '0 0 0.5rem' }}>📬</p>
                        <p style={{ margin: 0 }}>{mensajeVacio}</p>
                    </div>
                )}

                {pagina.last_page > 1 && (
                    <div style={{ display: 'flex', gap: '0.25rem', flexWrap: 'wrap', justifyContent: 'flex-end' }}>
                        {pagina.links.map((link, i) => (
                            <button
                                key={i}
                                disabled={!link.url}
                                onClick={() => irAUrl(link.url)}
                                dangerouslySetInnerHTML={{ __html: traducirEtiquetaPaginacion(link.label) }}
                                style={{
                                    border: '1px solid #e5e7eb',
                                    borderRadius: '0.375rem',
                                    padding: '0.3rem 0.65rem',
                                    fontSize: '0.75rem',
                                    cursor: link.url ? 'pointer' : 'default',
                                    backgroundColor: link.active ? '#2563eb' : 'white',
                                    color: link.active ? 'white' : (link.url ? '#374151' : '#d1d5db'),
                                    fontWeight: link.active ? '600' : '400',
                                }}
                            />
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}

function RespuestaForm({ notif, onCancelar }) {
    const [mensaje, setMensaje] = useState('');
    const [documento, setDocumento] = useState(null);
    const [enviando, setEnviando] = useState(false);
    const [error, setError] = useState('');

    const enviar = () => {
        if (!mensaje.trim()) {
            setError('Escribí un mensaje para responder.');
            return;
        }
        setError('');
        setEnviando(true);
        const datos = { mensaje };
        if (documento) datos.documento = documento;
        router.post(`/notificaciones/${notif.id}/responder`, datos, {
            forceFormData: true,
            preserveScroll: true,
            onSuccess: onCancelar,
            onError: (errs) => { setError(errs.mensaje || errs.documento || 'No se pudo enviar la respuesta.'); setEnviando(false); },
            onFinish: () => setEnviando(false),
        });
    };

    return (
        <div style={{ backgroundColor: '#f9fafb', border: '1px solid #e5e7eb', borderRadius: '0.5rem', padding: '0.875rem' }}>
            <textarea value={mensaje} onChange={e => setMensaje(e.target.value)} rows={3} placeholder={`Responder a ${notif.emisor?.name || ''}...`}
                style={{ width: '100%', padding: '0.5rem 0.625rem', border: '1px solid #d1d5db', borderRadius: '0.375rem', fontSize: '0.8125rem', boxSizing: 'border-box', resize: 'vertical', marginBottom: '0.5rem' }} />
            <input type="file" accept=".pdf,.jpg,.jpeg,.png,.webp" onChange={e => setDocumento(e.target.files[0] || null)}
                style={{ fontSize: '0.75rem', marginBottom: '0.5rem' }} />
            {error && <p style={{ color: '#dc2626', fontSize: '0.75rem', margin: '0 0 0.5rem' }}>{error}</p>}
            <div style={{ display: 'flex', gap: '0.5rem' }}>
                <button onClick={enviar} disabled={enviando} style={{ backgroundColor: enviando ? '#93c5fd' : '#2563eb', color: 'white', border: 'none', padding: '0.35rem 0.875rem', borderRadius: '0.375rem', cursor: enviando ? 'not-allowed' : 'pointer', fontSize: '0.75rem', fontWeight: '600' }}>
                    {enviando ? 'Enviando...' : 'Enviar respuesta'}
                </button>
                <button onClick={onCancelar} style={{ backgroundColor: 'white', color: '#374151', border: '1px solid #d1d5db', padding: '0.35rem 0.875rem', borderRadius: '0.375rem', cursor: 'pointer', fontSize: '0.75rem', fontWeight: '600' }}>
                    Cancelar
                </button>
            </div>
        </div>
    );
}
