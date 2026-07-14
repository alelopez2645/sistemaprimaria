import { Link, router, usePage } from '@inertiajs/react';
import Layout from '../../Components/Layout';

export default function Index() {
    const { licencias, personal, estadoFiltro, personalIdFiltro } = usePage().props;

    const col = { solicitada: { bg: '#fef3c7', color: '#92400e' }, aprobada: { bg: '#dcfce7', color: '#166534' }, rechazada: { bg: '#fee2e2', color: '#991b1b' } };
    const tipos = { con_goce: 'Con goce de sueldo', sin_goce: 'Sin goce de sueldo', articulo_medico: 'Art. medico' };

    const filtrar = (campo, valor) => router.get('/licencias', { estado: campo === 'estado' ? valor : estadoFiltro, personal_id: campo === 'personal_id' ? valor : personalIdFiltro });
    const aprobar = (id) => { if (confirm('Confirmar aprobacion?')) router.post(`/licencias/${id}/aprobar`); };
    const rechazar = (id) => { const m = prompt('Motivo del rechazo:'); if (m) router.post(`/licencias/${id}/rechazar`, { motivo_rechazo: m }); };

    const paramsExportar = new URLSearchParams(
        Object.fromEntries(Object.entries({ estado: estadoFiltro, personal_id: personalIdFiltro }).filter(([, v]) => v))
    ).toString();

    const th = { padding: '0.625rem 0.875rem', textAlign: 'left', fontSize: '0.75rem', fontWeight: '700', color: '#6b7280', textTransform: 'uppercase', letterSpacing: '0.05em', backgroundColor: '#f9fafb', borderBottom: '1px solid #e5e7eb' };
    const td = { padding: '0.75rem 0.875rem', fontSize: '0.8125rem', borderBottom: '1px solid #f3f4f6', verticalAlign: 'top' };

    return (
        <Layout titulo="Licencias">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem', flexWrap: 'wrap', gap: '0.75rem' }}>
                <h2 style={{ margin: 0, fontSize: '1.25rem', fontWeight: '700', color: '#1f2937' }}>Licencias del Personal</h2>
                <div style={{ display: 'flex', gap: '0.5rem' }}>
                    <a href={`/licencias/exportar/excel?${paramsExportar}`}
                       style={{ backgroundColor: '#16a34a', color: 'white', padding: '0.5rem 1rem', borderRadius: '0.5rem', textDecoration: 'none', fontWeight: '600', fontSize: '0.8125rem', display: 'inline-flex', alignItems: 'center', gap: '0.375rem' }}>
                        ⬇ Excel
                    </a>
                    <a href={`/licencias/exportar/pdf?${paramsExportar}`}
                       style={{ backgroundColor: '#dc2626', color: 'white', padding: '0.5rem 1rem', borderRadius: '0.5rem', textDecoration: 'none', fontWeight: '600', fontSize: '0.8125rem', display: 'inline-flex', alignItems: 'center', gap: '0.375rem' }}>
                        ⬇ PDF
                    </a>
                    <Link href="/licencias/create" style={{ backgroundColor: '#2563eb', color: 'white', padding: '0.5rem 1.25rem', borderRadius: '0.5rem', textDecoration: 'none', fontWeight: '600', fontSize: '0.875rem' }}>+ Nueva Licencia</Link>
                </div>
            </div>

            {/* Filtros */}
            <div style={{ backgroundColor: 'white', borderRadius: '0.75rem', padding: '1rem 1.25rem', boxShadow: '0 1px 4px rgba(0,0,0,0.06)', marginBottom: '1.25rem', display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
                <div>
                    <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: '600', color: '#6b7280', marginBottom: '0.25rem' }}>Estado</label>
                    <select value={estadoFiltro || ''} onChange={e => filtrar('estado', e.target.value || undefined)} style={{ padding: '0.375rem 0.625rem', border: '1.5px solid #d1d5db', borderRadius: '0.375rem', fontSize: '0.875rem' }}>
                        <option value="">Todos</option>
                        <option value="solicitada">Solicitada</option>
                        <option value="aprobada">Aprobada</option>
                        <option value="rechazada">Rechazada</option>
                    </select>
                </div>
                <div>
                    <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: '600', color: '#6b7280', marginBottom: '0.25rem' }}>Personal</label>
                    <select value={personalIdFiltro || ''} onChange={e => filtrar('personal_id', e.target.value || undefined)} style={{ padding: '0.375rem 0.625rem', border: '1.5px solid #d1d5db', borderRadius: '0.375rem', fontSize: '0.875rem', minWidth: '200px' }}>
                        <option value="">Todos</option>
                        {personal.map(p => <option key={p.id} value={p.id}>{p.apellido}, {p.nombre}</option>)}
                    </select>
                </div>
            </div>

            <div style={{ backgroundColor: 'white', borderRadius: '0.75rem', boxShadow: '0 1px 4px rgba(0,0,0,0.08)', overflow: 'hidden' }}>
                <div style={{ overflowX: 'auto' }}>
                    <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                        <thead>
                            <tr>
                                {['Personal', 'Tipo', 'Periodo', 'Motivo', 'Estado', 'Adjunto', 'Acciones'].map(h => <th key={h} style={th}>{h}</th>)}
                            </tr>
                        </thead>
                        <tbody>
                            {licencias.data.map(lic => {
                                const c = col[lic.estado] || {};
                                return (
                                    <tr key={lic.id} onMouseEnter={e => e.currentTarget.style.backgroundColor = '#f9fafb'} onMouseLeave={e => e.currentTarget.style.backgroundColor = 'transparent'}>
                                        <td style={td}>
                                            <div style={{ fontWeight: '600', color: '#111827' }}>{lic.personal?.apellido}, {lic.personal?.nombre}</div>
                                            <div style={{ fontSize: '0.7rem', color: '#9ca3af' }}>{lic.personal?.legajo}</div>
                                        </td>
                                        <td style={td}>{tipos[lic.tipo] || lic.tipo}</td>
                                        <td style={{ ...td, whiteSpace: 'nowrap' }}>
                                            {new Date(lic.fecha_inicio).toLocaleDateString('es-AR')}
                                            <div style={{ color: '#9ca3af', fontSize: '0.75rem' }}>al {new Date(lic.fecha_fin).toLocaleDateString('es-AR')}</div>
                                        </td>
                                        <td style={{ ...td, maxWidth: '180px', color: '#6b7280' }}>
                                            <span style={{ display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>{lic.motivo}</span>
                                        </td>
                                        <td style={td}>
                                            <span style={{ backgroundColor: c.bg, color: c.color, padding: '0.2rem 0.625rem', borderRadius: '9999px', fontSize: '0.75rem', fontWeight: '700' }}>
                                                {lic.estado.charAt(0).toUpperCase() + lic.estado.slice(1)}
                                            </span>
                                        </td>
                                        <td style={td}>
                                            {lic.adjunto_url ? <a href={`/licencias/${lic.id}/descargar-adjunto`} style={{ color: '#2563eb', fontSize: '0.8125rem' }}>Descargar</a> : <span style={{ color: '#d1d5db' }}>—</span>}
                                        </td>
                                        <td style={td}>
                                            <div style={{ display: 'flex', gap: '0.375rem', flexWrap: 'wrap' }}>
                                                <Link href={`/licencias/${lic.id}`} style={{ backgroundColor: '#e0e7ff', color: '#3730a3', padding: '0.25rem 0.5rem', borderRadius: '0.25rem', textDecoration: 'none', fontSize: '0.75rem', fontWeight: '500' }}>Ver</Link>
                                                {lic.estado === 'solicitada' && (
                                                    <>
                                                        <button onClick={() => aprobar(lic.id)} style={{ backgroundColor: '#dcfce7', color: '#166534', padding: '0.25rem 0.5rem', borderRadius: '0.25rem', border: 'none', cursor: 'pointer', fontSize: '0.75rem', fontWeight: '500' }}>Aprobar</button>
                                                        <button onClick={() => rechazar(lic.id)} style={{ backgroundColor: '#fee2e2', color: '#dc2626', padding: '0.25rem 0.5rem', borderRadius: '0.25rem', border: 'none', cursor: 'pointer', fontSize: '0.75rem', fontWeight: '500' }}>Rechazar</button>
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
                {licencias.data.length === 0 && <div style={{ padding: '3rem', textAlign: 'center', color: '#9ca3af' }}>No hay licencias con los filtros aplicados.</div>}
                <div style={{ padding: '0.875rem 1rem', borderTop: '1px solid #e5e7eb', color: '#9ca3af', fontSize: '0.75rem', textAlign: 'right' }}>{licencias.total} registros</div>
            </div>
        </Layout>
    );
}
