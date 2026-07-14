import { Link, router, usePage } from '@inertiajs/react';
import Layout from '../../Components/Layout';

export default function Show() {
    const { licencia } = usePage().props;
    const col = { solicitada: { bg: '#fef3c7', color: '#92400e' }, aprobada: { bg: '#dcfce7', color: '#166534' }, rechazada: { bg: '#fee2e2', color: '#991b1b' } };
    const tipos = { con_goce: 'Con goce de sueldo', sin_goce: 'Sin goce de sueldo', articulo_medico: 'Articulo medico' };
    const c = col[licencia.estado] || {};

    const aprobar  = () => { if (confirm('Confirmar aprobacion?')) router.post(`/licencias/${licencia.id}/aprobar`); };
    const rechazar = () => { const m = prompt('Motivo del rechazo:'); if (m) router.post(`/licencias/${licencia.id}/rechazar`, { motivo_rechazo: m }); };

    const Dato = ({ label, value }) => (
        <div>
            <dt style={{ fontSize: '0.7rem', fontWeight: '700', color: '#9ca3af', textTransform: 'uppercase', marginBottom: '0.25rem' }}>{label}</dt>
            <dd style={{ margin: 0, color: '#111827', fontWeight: '500' }}>{value || '—'}</dd>
        </div>
    );

    return (
        <Layout titulo="Detalle de Licencia" volver="/licencias">
            <div style={{ maxWidth: '780px' }}>
                <div style={{ backgroundColor: 'white', borderRadius: '0.75rem', boxShadow: '0 1px 4px rgba(0,0,0,0.08)', overflow: 'hidden' }}>
                    {/* Header */}
                    <div style={{ padding: '1.5rem 2rem', borderBottom: '1px solid #e5e7eb', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <div>
                            <h2 style={{ margin: '0 0 0.25rem', fontSize: '1.25rem', fontWeight: '700', color: '#111827' }}>{licencia.personal?.apellido}, {licencia.personal?.nombre}</h2>
                            <p style={{ margin: 0, color: '#6b7280', fontSize: '0.875rem' }}>{licencia.personal?.legajo}</p>
                        </div>
                        <span style={{ backgroundColor: c.bg, color: c.color, padding: '0.375rem 1rem', borderRadius: '9999px', fontWeight: '700', fontSize: '0.8125rem' }}>
                            {licencia.estado.charAt(0).toUpperCase() + licencia.estado.slice(1)}
                        </span>
                    </div>

                    {/* Datos */}
                    <dl style={{ padding: '1.75rem 2rem', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '1.25rem' }}>
                        <Dato label="Tipo" value={tipos[licencia.tipo]} />
                        <Dato label="Fecha inicio" value={new Date(licencia.fecha_inicio).toLocaleDateString('es-AR')} />
                        <Dato label="Fecha fin" value={new Date(licencia.fecha_fin).toLocaleDateString('es-AR')} />
                        <Dato label="Solicitada por" value={licencia.solicitada_por?.name} />
                        {licencia.aprobada_por && (
                            <Dato label={licencia.estado === 'rechazada' ? 'Rechazada por' : 'Aprobada por'} value={licencia.aprobada_por?.name} />
                        )}
                        <div style={{ gridColumn: '1 / -1' }}>
                            <dt style={{ fontSize: '0.7rem', fontWeight: '700', color: '#9ca3af', textTransform: 'uppercase', marginBottom: '0.25rem' }}>Motivo</dt>
                            <dd style={{ margin: 0, color: '#374151', lineHeight: 1.6 }}>{licencia.motivo}</dd>
                        </div>
                        {licencia.motivo_rechazo && (
                            <div style={{ gridColumn: '1 / -1', backgroundColor: '#fee2e2', padding: '1rem', borderRadius: '0.5rem' }}>
                                <dt style={{ fontSize: '0.7rem', fontWeight: '700', color: '#991b1b', textTransform: 'uppercase', marginBottom: '0.25rem' }}>Motivo de rechazo</dt>
                                <dd style={{ margin: 0, color: '#7f1d1d' }}>{licencia.motivo_rechazo}</dd>
                            </div>
                        )}
                        {licencia.adjunto_url && (
                            <div>
                                <dt style={{ fontSize: '0.7rem', fontWeight: '700', color: '#9ca3af', textTransform: 'uppercase', marginBottom: '0.25rem' }}>Adjunto</dt>
                                <dd style={{ margin: 0 }}>
                                    <a href={`/licencias/${licencia.id}/descargar-adjunto`} style={{ color: '#2563eb' }}>Descargar archivo adjunto</a>
                                </dd>
                            </div>
                        )}
                    </dl>

                    {/* Acciones */}
                    {licencia.estado === 'solicitada' && (
                        <div style={{ padding: '1.25rem 2rem', borderTop: '1px solid #e5e7eb', display: 'flex', gap: '0.75rem' }}>
                            <button onClick={aprobar} style={{ backgroundColor: '#16a34a', color: 'white', padding: '0.625rem 1.5rem', borderRadius: '0.5rem', border: 'none', cursor: 'pointer', fontWeight: '600' }}>Aprobar licencia</button>
                            <button onClick={rechazar} style={{ backgroundColor: '#dc2626', color: 'white', padding: '0.625rem 1.5rem', borderRadius: '0.5rem', border: 'none', cursor: 'pointer', fontWeight: '600' }}>Rechazar licencia</button>
                        </div>
                    )}
                </div>
            </div>
        </Layout>
    );
}
