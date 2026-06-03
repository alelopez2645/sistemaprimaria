import { Link, router, usePage } from '@inertiajs/react';

export default function Index() {
    const { notificaciones } = usePage().props;

    const tipoColores = {
        informacion: { bg: '#dbeafe', color: '#1e40af', icon: 'ℹ️' },
        alerta:      { bg: '#fef3c7', color: '#92400e', icon: '⚠️' },
        urgente:     { bg: '#fee2e2', color: '#991b1b', icon: '🚨' },
    };

    return (
        <div style={{ minHeight: '100vh', backgroundColor: '#f9fafb' }}>
            <header style={{ backgroundColor: '#1f2937', color: 'white', padding: '1.5rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                    <h1 style={{ fontSize: '1.5rem', fontWeight: 'bold', margin: 0 }}>🎓 Gestión Escolar</h1>
                    <p style={{ margin: '0.5rem 0 0 0', fontSize: '0.875rem', opacity: 0.9 }}>Notificaciones</p>
                </div>
                <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
                    <Link href="/dashboard" style={{ color: '#9ca3af', textDecoration: 'none', fontSize: '0.875rem' }}>Dashboard</Link>
                    <button onClick={() => router.post('/logout')} style={{ backgroundColor: '#ef4444', color: 'white', padding: '0.5rem 1rem', borderRadius: '0.375rem', border: 'none', cursor: 'pointer' }}>
                        Cerrar sesión
                    </button>
                </div>
            </header>

            <main style={{ maxWidth: '800px', margin: '0 auto', padding: '2rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
                    <h2 style={{ margin: 0, fontSize: '1.5rem', fontWeight: 'bold', color: '#1f2937' }}>Mis Notificaciones</h2>
                    <Link href="/notificaciones/create" style={{ backgroundColor: '#2563eb', color: 'white', padding: '0.625rem 1.25rem', borderRadius: '0.375rem', textDecoration: 'none', fontWeight: '500' }}>
                        ✉️ Nueva notificación
                    </Link>
                </div>

                <div style={{ display: 'grid', gap: '0.75rem' }}>
                    {notificaciones.data.map(notif => {
                        const col = tipoColores[notif.tipo] || tipoColores.informacion;
                        const leida = !!notif.leida_at;
                        return (
                            <div key={notif.id} style={{
                                backgroundColor: leida ? 'white' : '#eff6ff',
                                border: `1px solid ${leida ? '#e5e7eb' : '#bfdbfe'}`,
                                borderLeft: `4px solid ${leida ? '#e5e7eb' : '#2563eb'}`,
                                borderRadius: '0.5rem',
                                padding: '1.25rem',
                                display: 'flex',
                                gap: '1rem',
                                alignItems: 'flex-start',
                            }}>
                                <span style={{ fontSize: '1.5rem', flexShrink: 0 }}>{col.icon}</span>
                                <div style={{ flex: 1 }}>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.5rem' }}>
                                        <div>
                                            <span style={{ fontWeight: leida ? '500' : '700', color: '#111827', fontSize: '0.9375rem' }}>{notif.titulo}</span>
                                            <span style={{ marginLeft: '0.75rem', backgroundColor: col.bg, color: col.color, padding: '0.15rem 0.5rem', borderRadius: '0.25rem', fontSize: '0.7rem', fontWeight: '600' }}>
                                                {notif.tipo}
                                            </span>
                                        </div>
                                        {!leida && (
                                            <span style={{ backgroundColor: '#2563eb', borderRadius: '9999px', width: '8px', height: '8px', display: 'inline-block', flexShrink: 0, marginTop: '4px' }} />
                                        )}
                                    </div>
                                    <p style={{ margin: '0 0 0.75rem', color: '#374151', lineHeight: 1.6, fontSize: '0.875rem' }}>{notif.mensaje}</p>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.75rem', color: '#6b7280' }}>
                                        <span>De: {notif.emisor?.name || 'Sistema'} · {new Date(notif.created_at).toLocaleString('es-AR')}</span>
                                        {leida && <span style={{ color: '#9ca3af' }}>✓ Leída</span>}
                                    </div>
                                </div>
                            </div>
                        );
                    })}
                </div>

                {notificaciones.data.length === 0 && (
                    <div style={{ backgroundColor: 'white', padding: '3rem', borderRadius: '0.5rem', textAlign: 'center', color: '#6b7280', boxShadow: '0 1px 3px rgba(0,0,0,0.1)' }}>
                        <p style={{ fontSize: '2rem', marginBottom: '0.5rem' }}>📬</p>
                        <p>No tenés notificaciones.</p>
                    </div>
                )}

                <div style={{ marginTop: '1rem', color: '#6b7280', fontSize: '0.875rem', textAlign: 'right' }}>
                    {notificaciones.total} notificaciones en total
                </div>
            </main>
        </div>
    );
}
