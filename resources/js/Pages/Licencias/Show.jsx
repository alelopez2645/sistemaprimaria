import { Link, router, usePage } from '@inertiajs/react';

export default function Show() {
    const { licencia } = usePage().props;

    const tiposLabel = {
        con_goce:       'Con goce de sueldo',
        sin_goce:       'Sin goce de sueldo',
        articulo_medico:'Artículo médico',
    };

    const estadosColores = {
        solicitada: { bg: '#fef3c7', color: '#92400e' },
        aprobada:   { bg: '#dcfce7', color: '#166534' },
        rechazada:  { bg: '#fee2e2', color: '#991b1b' },
    };

    const col = estadosColores[licencia.estado] || {};

    const handleAprobar = () => {
        if (confirm('¿Confirmar aprobación?')) router.post(`/licencias/${licencia.id}/aprobar`);
    };

    const handleRechazar = () => {
        const motivo = prompt('Motivo del rechazo:');
        if (motivo) router.post(`/licencias/${licencia.id}/rechazar`, { motivo_rechazo: motivo });
    };

    const Campo = ({ label, value }) => (
        <div>
            <dt style={{ fontSize: '0.75rem', fontWeight: '600', color: '#6b7280', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '0.25rem' }}>{label}</dt>
            <dd style={{ color: '#111827', fontSize: '0.9375rem', margin: 0 }}>{value || '—'}</dd>
        </div>
    );

    return (
        <div style={{ minHeight: '100vh', backgroundColor: '#f9fafb' }}>
            <header style={{ backgroundColor: '#1f2937', color: 'white', padding: '1.5rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                    <h1 style={{ fontSize: '1.5rem', fontWeight: 'bold', margin: 0 }}>🎓 Gestión Escolar</h1>
                    <p style={{ margin: '0.5rem 0 0 0', fontSize: '0.875rem', opacity: 0.9 }}>Detalle de Licencia</p>
                </div>
                <button onClick={() => router.post('/logout')} style={{ backgroundColor: '#ef4444', color: 'white', padding: '0.5rem 1rem', borderRadius: '0.375rem', border: 'none', cursor: 'pointer' }}>
                    Cerrar sesión
                </button>
            </header>

            <main style={{ maxWidth: '800px', margin: '0 auto', padding: '2rem' }}>
                <Link href="/licencias" style={{ color: '#2563eb', textDecoration: 'none', display: 'inline-block', marginBottom: '1.5rem' }}>← Volver a Licencias</Link>

                <div style={{ backgroundColor: 'white', borderRadius: '0.5rem', boxShadow: '0 1px 3px rgba(0,0,0,0.1)', overflow: 'hidden' }}>
                    {/* Header de la tarjeta */}
                    <div style={{ padding: '1.5rem 2rem', borderBottom: '1px solid #e5e7eb', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <div>
                            <h2 style={{ margin: 0, fontSize: '1.25rem', fontWeight: 'bold', color: '#111827' }}>
                                {licencia.personal?.apellido}, {licencia.personal?.nombre}
                            </h2>
                            <p style={{ margin: '0.25rem 0 0', color: '#6b7280', fontSize: '0.875rem' }}>{licencia.personal?.legajo}</p>
                        </div>
                        <span style={{ backgroundColor: col.bg, color: col.color, padding: '0.375rem 1rem', borderRadius: '9999px', fontWeight: '600', fontSize: '0.875rem' }}>
                            {licencia.estado.charAt(0).toUpperCase() + licencia.estado.slice(1)}
                        </span>
                    </div>

                    {/* Datos */}
                    <dl style={{ padding: '2rem', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1.5rem' }}>
                        <Campo label="Tipo" value={tiposLabel[licencia.tipo]} />
                        <Campo label="Fecha inicio" value={new Date(licencia.fecha_inicio).toLocaleDateString('es-AR')} />
                        <Campo label="Fecha fin" value={new Date(licencia.fecha_fin).toLocaleDateString('es-AR')} />
                        <Campo label="Solicitada por" value={licencia.solicitada_por_usuario?.name} />
                        {licencia.aprobada_por_usuario && (
                            <Campo label={licencia.estado === 'rechazada' ? 'Rechazada por' : 'Aprobada por'} value={licencia.aprobada_por_usuario?.name} />
                        )}
                        <div style={{ gridColumn: '1 / -1' }}>
                            <dt style={{ fontSize: '0.75rem', fontWeight: '600', color: '#6b7280', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '0.25rem' }}>Motivo</dt>
                            <dd style={{ color: '#111827', margin: 0, lineHeight: 1.6 }}>{licencia.motivo}</dd>
                        </div>
                        {licencia.motivo_rechazo && (
                            <div style={{ gridColumn: '1 / -1', backgroundColor: '#fee2e2', padding: '1rem', borderRadius: '0.375rem' }}>
                                <dt style={{ fontSize: '0.75rem', fontWeight: '600', color: '#991b1b', textTransform: 'uppercase', marginBottom: '0.25rem' }}>Motivo de rechazo</dt>
                                <dd style={{ color: '#7f1d1d', margin: 0 }}>{licencia.motivo_rechazo}</dd>
                            </div>
                        )}
                        {licencia.adjunto_url && (
                            <Campo label="Adjunto" value={
                                <a href={`/storage/${licencia.adjunto_url}`} target="_blank" rel="noreferrer" style={{ color: '#2563eb' }}>📎 Ver archivo adjunto</a>
                            } />
                        )}
                    </dl>

                    {/* Acciones */}
                    {licencia.estado === 'solicitada' && (
                        <div style={{ padding: '1.5rem 2rem', borderTop: '1px solid #e5e7eb', display: 'flex', gap: '1rem' }}>
                            <button onClick={handleAprobar} style={{ backgroundColor: '#16a34a', color: 'white', padding: '0.625rem 1.5rem', borderRadius: '0.375rem', border: 'none', cursor: 'pointer', fontWeight: '500' }}>
                                ✓ Aprobar licencia
                            </button>
                            <button onClick={handleRechazar} style={{ backgroundColor: '#dc2626', color: 'white', padding: '0.625rem 1.5rem', borderRadius: '0.375rem', border: 'none', cursor: 'pointer', fontWeight: '500' }}>
                                ✗ Rechazar licencia
                            </button>
                        </div>
                    )}
                </div>
            </main>
        </div>
    );
}
