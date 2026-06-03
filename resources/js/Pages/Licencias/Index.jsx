import { Link, router, usePage } from '@inertiajs/react';

export default function Index() {
    const { licencias, personal, estadoFiltro, personalIdFiltro } = usePage().props;
    const flash = usePage().props.flash || {};

    const estadosColores = {
        solicitada: { bg: '#fef3c7', color: '#92400e' },
        aprobada:   { bg: '#dcfce7', color: '#166534' },
        rechazada:  { bg: '#fee2e2', color: '#991b1b' },
    };

    const tiposLabel = {
        con_goce:      'Con goce de sueldo',
        sin_goce:      'Sin goce de sueldo',
        articulo_medico: 'Artículo médico',
    };

    const handleFiltro = (campo, valor) => {
        router.get('/licencias', {
            estado:      campo === 'estado'      ? valor : estadoFiltro,
            personal_id: campo === 'personal_id' ? valor : personalIdFiltro,
        });
    };

    const handleAprobar = (id) => {
        if (confirm('¿Confirmar aprobación de la licencia?')) {
            router.post(`/licencias/${id}/aprobar`);
        }
    };

    const handleRechazar = (id) => {
        const motivo = prompt('Motivo del rechazo:');
        if (motivo) {
            router.post(`/licencias/${id}/rechazar`, { motivo_rechazo: motivo });
        }
    };

    return (
        <div style={{ minHeight: '100vh', backgroundColor: '#f9fafb' }}>
            <header style={{ backgroundColor: '#1f2937', color: 'white', padding: '1.5rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                    <h1 style={{ fontSize: '1.5rem', fontWeight: 'bold', margin: 0 }}>🎓 Gestión Escolar</h1>
                    <p style={{ margin: '0.5rem 0 0 0', fontSize: '0.875rem', opacity: 0.9 }}>Gestión de Licencias</p>
                </div>
                <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
                    <Link href="/dashboard" style={{ color: '#9ca3af', textDecoration: 'none', fontSize: '0.875rem' }}>Dashboard</Link>
                    <button onClick={() => router.post('/logout')} style={{ backgroundColor: '#ef4444', color: 'white', padding: '0.5rem 1rem', borderRadius: '0.375rem', border: 'none', cursor: 'pointer' }}>
                        Cerrar sesión
                    </button>
                </div>
            </header>

            <main style={{ maxWidth: '1200px', margin: '0 auto', padding: '2rem' }}>
                {flash.success && (
                    <div style={{ backgroundColor: '#dcfce7', color: '#166534', padding: '1rem', borderRadius: '0.375rem', marginBottom: '1rem' }}>
                        ✅ {flash.success}
                    </div>
                )}

                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
                    <h2 style={{ fontSize: '1.5rem', fontWeight: 'bold', color: '#1f2937', margin: 0 }}>Licencias del Personal</h2>
                    <Link href="/licencias/create" style={{ backgroundColor: '#2563eb', color: 'white', padding: '0.625rem 1.25rem', borderRadius: '0.375rem', textDecoration: 'none', fontWeight: '500' }}>
                        ➕ Nueva Licencia
                    </Link>
                </div>

                {/* Filtros */}
                <div style={{ backgroundColor: 'white', padding: '1.5rem', borderRadius: '0.5rem', boxShadow: '0 1px 3px rgba(0,0,0,0.1)', marginBottom: '1.5rem', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem' }}>
                    <div>
                        <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '500', color: '#374151', fontSize: '0.875rem' }}>Estado:</label>
                        <select value={estadoFiltro || ''} onChange={e => handleFiltro('estado', e.target.value || undefined)}
                            style={{ width: '100%', padding: '0.5rem', border: '1px solid #d1d5db', borderRadius: '0.375rem' }}>
                            <option value="">Todos</option>
                            <option value="solicitada">Solicitada</option>
                            <option value="aprobada">Aprobada</option>
                            <option value="rechazada">Rechazada</option>
                        </select>
                    </div>
                    <div>
                        <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '500', color: '#374151', fontSize: '0.875rem' }}>Personal:</label>
                        <select value={personalIdFiltro || ''} onChange={e => handleFiltro('personal_id', e.target.value || undefined)}
                            style={{ width: '100%', padding: '0.5rem', border: '1px solid #d1d5db', borderRadius: '0.375rem' }}>
                            <option value="">Todos</option>
                            {personal.map(p => (
                                <option key={p.id} value={p.id}>{p.apellido}, {p.nombre}</option>
                            ))}
                        </select>
                    </div>
                </div>

                {/* Tabla */}
                <div style={{ backgroundColor: 'white', borderRadius: '0.5rem', boxShadow: '0 1px 3px rgba(0,0,0,0.1)', overflow: 'hidden' }}>
                    <div style={{ overflowX: 'auto' }}>
                        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                            <thead>
                                <tr style={{ backgroundColor: '#f3f4f6' }}>
                                    {['Personal', 'Tipo', 'Período', 'Motivo', 'Estado', 'Adjunto', 'Acciones'].map(h => (
                                        <th key={h} style={{ padding: '1rem', textAlign: 'left', fontWeight: '600', color: '#374151', fontSize: '0.875rem' }}>{h}</th>
                                    ))}
                                </tr>
                            </thead>
                            <tbody>
                                {licencias.data.map(lic => {
                                    const col = estadosColores[lic.estado] || {};
                                    return (
                                        <tr key={lic.id} style={{ borderTop: '1px solid #e5e7eb' }}
                                            onMouseEnter={e => e.currentTarget.style.backgroundColor = '#f9fafb'}
                                            onMouseLeave={e => e.currentTarget.style.backgroundColor = 'transparent'}>
                                            <td style={{ padding: '1rem', color: '#111827', fontWeight: '500' }}>
                                                {lic.personal?.apellido}, {lic.personal?.nombre}
                                                <div style={{ fontSize: '0.75rem', color: '#6b7280' }}>{lic.personal?.legajo}</div>
                                            </td>
                                            <td style={{ padding: '1rem', color: '#374151', fontSize: '0.875rem' }}>{tiposLabel[lic.tipo] || lic.tipo}</td>
                                            <td style={{ padding: '1rem', color: '#374151', fontSize: '0.875rem' }}>
                                                {new Date(lic.fecha_inicio).toLocaleDateString('es-AR')}<br />
                                                <span style={{ color: '#6b7280' }}>al {new Date(lic.fecha_fin).toLocaleDateString('es-AR')}</span>
                                            </td>
                                            <td style={{ padding: '1rem', color: '#374151', fontSize: '0.875rem', maxWidth: '200px' }}>
                                                <span style={{ display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>{lic.motivo}</span>
                                            </td>
                                            <td style={{ padding: '1rem' }}>
                                                <span style={{ backgroundColor: col.bg, color: col.color, padding: '0.25rem 0.75rem', borderRadius: '9999px', fontSize: '0.75rem', fontWeight: '600' }}>
                                                    {lic.estado.charAt(0).toUpperCase() + lic.estado.slice(1)}
                                                </span>
                                            </td>
                                            <td style={{ padding: '1rem' }}>
                                                {lic.adjunto_url
                                                    ? <a href={`/storage/${lic.adjunto_url}`} target="_blank" rel="noreferrer" style={{ color: '#2563eb', fontSize: '0.875rem' }}>📎 Ver</a>
                                                    : <span style={{ color: '#9ca3af', fontSize: '0.875rem' }}>—</span>
                                                }
                                            </td>
                                            <td style={{ padding: '1rem' }}>
                                                <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                                                    <Link href={`/licencias/${lic.id}`} style={{ backgroundColor: '#e5e7eb', color: '#374151', padding: '0.25rem 0.625rem', borderRadius: '0.25rem', textDecoration: 'none', fontSize: '0.75rem' }}>Ver</Link>
                                                    {lic.estado === 'solicitada' && (
                                                        <>
                                                            <button onClick={() => handleAprobar(lic.id)} style={{ backgroundColor: '#16a34a', color: 'white', padding: '0.25rem 0.625rem', borderRadius: '0.25rem', border: 'none', cursor: 'pointer', fontSize: '0.75rem' }}>✓ Aprobar</button>
                                                            <button onClick={() => handleRechazar(lic.id)} style={{ backgroundColor: '#dc2626', color: 'white', padding: '0.25rem 0.625rem', borderRadius: '0.25rem', border: 'none', cursor: 'pointer', fontSize: '0.75rem' }}>✗ Rechazar</button>
                                                        </>
                                                    )}
                                                </div>
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>
                    {licencias.data.length === 0 && (
                        <div style={{ padding: '3rem', textAlign: 'center', color: '#6b7280' }}>
                            No hay licencias registradas con los filtros aplicados.
                        </div>
                    )}
                    <div style={{ padding: '1rem', borderTop: '1px solid #e5e7eb', color: '#6b7280', fontSize: '0.875rem', textAlign: 'right' }}>
                        {licencias.total} registros en total
                    </div>
                </div>
            </main>
        </div>
    );
}
