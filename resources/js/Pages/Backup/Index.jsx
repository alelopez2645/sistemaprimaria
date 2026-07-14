import { Link, router, usePage } from '@inertiajs/react';
import { useState } from 'react';
import Layout from '../../Components/Layout';

export default function Index() {
    const { backups } = usePage().props;
    const [realizando, setRealizando] = useState(false);

    const handleBackup = () => {
        if (!confirm('Iniciar backup manual ahora?')) return;
        setRealizando(true);
        router.post('/backup/realizar', {}, { onFinish: () => setRealizando(false) });
    };

    const col = {
        completado: { bg: '#dcfce7', color: '#166534' },
        en_proceso: { bg: '#fef3c7', color: '#92400e' },
        fallido:    { bg: '#fee2e2', color: '#991b1b' },
    };

    const th = { padding: '0.625rem 0.875rem', textAlign: 'left', fontSize: '0.75rem', fontWeight: '700', color: '#6b7280', textTransform: 'uppercase', letterSpacing: '0.05em', backgroundColor: '#f9fafb', borderBottom: '1px solid #e5e7eb' };
    const td = { padding: '0.75rem 0.875rem', fontSize: '0.8125rem', borderBottom: '1px solid #f3f4f6' };

    return (
        <Layout titulo="Backups">
            {/* Accion */}
            <div style={{ backgroundColor: 'white', borderRadius: '0.75rem', padding: '1.5rem', boxShadow: '0 1px 4px rgba(0,0,0,0.08)', marginBottom: '1.5rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
                <div>
                    <h2 style={{ margin: '0 0 0.375rem', fontSize: '1.125rem', fontWeight: '700', color: '#111827' }}>Backups de la Base de Datos</h2>
                    <p style={{ margin: 0, color: '#6b7280', fontSize: '0.875rem' }}>Los backups automaticos se ejecutan diariamente a las 2:00 AM cifrados con AES-256.</p>
                </div>
                <button onClick={handleBackup} disabled={realizando} style={{ backgroundColor: realizando ? '#93c5fd' : '#2563eb', color: 'white', padding: '0.625rem 1.5rem', borderRadius: '0.5rem', border: 'none', cursor: realizando ? 'not-allowed' : 'pointer', fontWeight: '600', whiteSpace: 'nowrap' }}>
                    {realizando ? 'Realizando...' : 'Backup Manual'}
                </button>
            </div>

            <div style={{ backgroundColor: 'white', borderRadius: '0.75rem', boxShadow: '0 1px 4px rgba(0,0,0,0.08)', overflow: 'hidden' }}>
                <div style={{ overflowX: 'auto' }}>
                    <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                        <thead>
                            <tr>{['Archivo', 'Tipo', 'Tamano', 'Estado', 'Por', 'Fecha', 'Accion'].map(h => <th key={h} style={th}>{h}</th>)}</tr>
                        </thead>
                        <tbody>
                            {backups.data.map(b => {
                                const c = col[b.estado] || {};
                                return (
                                    <tr key={b.id} onMouseEnter={e => e.currentTarget.style.backgroundColor = '#f9fafb'} onMouseLeave={e => e.currentTarget.style.backgroundColor = 'transparent'}>
                                        <td style={{ ...td, fontFamily: 'monospace', fontSize: '0.75rem', color: '#374151' }}>{b.nombre_archivo}</td>
                                        <td style={td}>
                                            <span style={{ backgroundColor: b.tipo === 'manual' ? '#e0e7ff' : '#d1fae5', color: b.tipo === 'manual' ? '#3730a3' : '#065f46', padding: '0.2rem 0.5rem', borderRadius: '9999px', fontSize: '0.7rem', fontWeight: '700' }}>{b.tipo}</span>
                                        </td>
                                        <td style={{ ...td, color: '#6b7280' }}>{b.tamaño_formateado || '—'}</td>
                                        <td style={td}>
                                            <span style={{ backgroundColor: c.bg, color: c.color, padding: '0.2rem 0.625rem', borderRadius: '9999px', fontSize: '0.75rem', fontWeight: '700' }}>{b.estado}</span>
                                        </td>
                                        <td style={{ ...td, color: '#6b7280' }}>{b.realizado_por?.name || 'Sistema'}</td>
                                        <td style={{ ...td, color: '#6b7280', whiteSpace: 'nowrap', fontSize: '0.75rem' }}>{new Date(b.created_at).toLocaleString('es-AR')}</td>
                                        <td style={td}>
                                            {b.estado === 'completado' && (
                                                <a href={`/backup/${b.id}/descargar`} style={{ backgroundColor: '#dcfce7', color: '#166534', padding: '0.25rem 0.625rem', borderRadius: '0.25rem', textDecoration: 'none', fontSize: '0.75rem', fontWeight: '600' }}>Descargar</a>
                                            )}
                                        </td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                </div>
                {backups.data.length === 0 && <div style={{ padding: '3rem', textAlign: 'center', color: '#9ca3af' }}>Aun no hay backups registrados.</div>}
                <div style={{ padding: '0.875rem 1rem', borderTop: '1px solid #e5e7eb', color: '#9ca3af', fontSize: '0.75rem', textAlign: 'right' }}>{backups.total} backups</div>
            </div>
        </Layout>
    );
}
