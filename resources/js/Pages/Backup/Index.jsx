import { Link, router, usePage } from '@inertiajs/react';
import { useState } from 'react';

export default function Index() {
    const { backups } = usePage().props;
    const flash = usePage().props.flash || {};
    const [realizando, setRealizando] = useState(false);

    const handleBackup = () => {
        if (!confirm('¿Iniciar backup manual ahora? Esto puede tardar unos segundos.')) return;
        setRealizando(true);
        router.post('/backup/realizar', {}, {
            onFinish: () => setRealizando(false),
        });
    };

    const estadoColores = {
        completado:  { bg: '#dcfce7', color: '#166534' },
        en_proceso:  { bg: '#fef3c7', color: '#92400e' },
        fallido:     { bg: '#fee2e2', color: '#991b1b' },
    };

    return (
        <div style={{ minHeight: '100vh', backgroundColor: '#f9fafb' }}>
            <header style={{ backgroundColor: '#1f2937', color: 'white', padding: '1.5rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                    <h1 style={{ fontSize: '1.5rem', fontWeight: 'bold', margin: 0 }}>🎓 Gestión Escolar</h1>
                    <p style={{ margin: '0.5rem 0 0 0', fontSize: '0.875rem', opacity: 0.9 }}>Gestión de Backups</p>
                </div>
                <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
                    <Link href="/dashboard" style={{ color: '#9ca3af', textDecoration: 'none', fontSize: '0.875rem' }}>Dashboard</Link>
                    <button onClick={() => router.post('/logout')} style={{ backgroundColor: '#ef4444', color: 'white', padding: '0.5rem 1rem', borderRadius: '0.375rem', border: 'none', cursor: 'pointer' }}>
                        Cerrar sesión
                    </button>
                </div>
            </header>

            <main style={{ maxWidth: '1000px', margin: '0 auto', padding: '2rem' }}>
                {flash.success && (
                    <div style={{ backgroundColor: '#dcfce7', color: '#166534', padding: '1rem', borderRadius: '0.375rem', marginBottom: '1rem' }}>✅ {flash.success}</div>
                )}
                {flash.error && (
                    <div style={{ backgroundColor: '#fee2e2', color: '#991b1b', padding: '1rem', borderRadius: '0.375rem', marginBottom: '1rem' }}>❌ {flash.error}</div>
                )}

                {/* Bloque de acción */}
                <div style={{ backgroundColor: 'white', padding: '2rem', borderRadius: '0.5rem', boxShadow: '0 1px 3px rgba(0,0,0,0.1)', marginBottom: '1.5rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div>
                        <h2 style={{ margin: '0 0 0.5rem', fontSize: '1.25rem', fontWeight: 'bold', color: '#1f2937' }}>Backups de la Base de Datos</h2>
                        <p style={{ margin: 0, color: '#6b7280', fontSize: '0.875rem' }}>
                            Realiza un backup manual o descargá los existentes. Los backups automáticos se ejecutan a las 2:00 AM diariamente.
                        </p>
                    </div>
                    <button onClick={handleBackup} disabled={realizando}
                        style={{ backgroundColor: realizando ? '#93c5fd' : '#2563eb', color: 'white', padding: '0.75rem 1.5rem', borderRadius: '0.375rem', border: 'none', cursor: realizando ? 'not-allowed' : 'pointer', fontWeight: '600', whiteSpace: 'nowrap', marginLeft: '2rem' }}>
                        {realizando ? '⏳ Realizando...' : '🗄️ Backup Manual'}
                    </button>
                </div>

                {/* Tabla */}
                <div style={{ backgroundColor: 'white', borderRadius: '0.5rem', boxShadow: '0 1px 3px rgba(0,0,0,0.1)', overflow: 'hidden' }}>
                    <div style={{ overflowX: 'auto' }}>
                        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                            <thead>
                                <tr style={{ backgroundColor: '#f3f4f6' }}>
                                    {['Archivo', 'Tipo', 'Tamaño', 'Estado', 'Realizado por', 'Fecha', 'Acciones'].map(h => (
                                        <th key={h} style={{ padding: '0.875rem 1rem', textAlign: 'left', fontWeight: '600', color: '#374151', fontSize: '0.8rem' }}>{h}</th>
                                    ))}
                                </tr>
                            </thead>
                            <tbody>
                                {backups.data.map(b => {
                                    const col = estadoColores[b.estado] || {};
                                    return (
                                        <tr key={b.id} style={{ borderTop: '1px solid #e5e7eb' }}
                                            onMouseEnter={e => e.currentTarget.style.backgroundColor = '#f9fafb'}
                                            onMouseLeave={e => e.currentTarget.style.backgroundColor = 'transparent'}>
                                            <td style={{ padding: '0.875rem 1rem', fontSize: '0.8rem', color: '#111827', fontFamily: 'monospace' }}>{b.nombre_archivo}</td>
                                            <td style={{ padding: '0.875rem 1rem' }}>
                                                <span style={{ backgroundColor: b.tipo === 'manual' ? '#e0e7ff' : '#d1fae5', color: b.tipo === 'manual' ? '#3730a3' : '#065f46', padding: '0.2rem 0.6rem', borderRadius: '0.25rem', fontSize: '0.75rem', fontWeight: '600' }}>
                                                    {b.tipo}
                                                </span>
                                            </td>
                                            <td style={{ padding: '0.875rem 1rem', fontSize: '0.875rem', color: '#374151' }}>
                                                {b.tamaño_formateado || '—'}
                                            </td>
                                            <td style={{ padding: '0.875rem 1rem' }}>
                                                <span style={{ backgroundColor: col.bg, color: col.color, padding: '0.2rem 0.6rem', borderRadius: '0.25rem', fontSize: '0.75rem', fontWeight: '600' }}>
                                                    {b.estado}
                                                </span>
                                                {b.detalle_error && (
                                                    <div style={{ fontSize: '0.7rem', color: '#dc2626', marginTop: '0.25rem' }} title={b.detalle_error}>Error ⚠️</div>
                                                )}
                                            </td>
                                            <td style={{ padding: '0.875rem 1rem', fontSize: '0.875rem', color: '#374151' }}>{b.realizado_por?.name || 'Sistema'}</td>
                                            <td style={{ padding: '0.875rem 1rem', fontSize: '0.8rem', color: '#6b7280', whiteSpace: 'nowrap' }}>
                                                {new Date(b.created_at).toLocaleString('es-AR')}
                                            </td>
                                            <td style={{ padding: '0.875rem 1rem' }}>
                                                {b.estado === 'completado' && (
                                                    <a href={`/backup/${b.id}/descargar`} style={{ backgroundColor: '#059669', color: 'white', padding: '0.25rem 0.75rem', borderRadius: '0.25rem', textDecoration: 'none', fontSize: '0.75rem', fontWeight: '500' }}>
                                                        ⬇ Descargar
                                                    </a>
                                                )}
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>
                    {backups.data.length === 0 && (
                        <div style={{ padding: '3rem', textAlign: 'center', color: '#6b7280' }}>Aún no hay backups registrados.</div>
                    )}
                    <div style={{ padding: '1rem', borderTop: '1px solid #e5e7eb', color: '#6b7280', fontSize: '0.875rem', textAlign: 'right' }}>
                        {backups.total} backups en total
                    </div>
                </div>
            </main>
        </div>
    );
}
