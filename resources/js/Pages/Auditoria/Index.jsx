import { Link, router, usePage } from '@inertiajs/react';
import { useState } from 'react';
import Layout from '../../Components/Layout';

export default function Index() {
    const { registros, modulos, acciones, filtros } = usePage().props;
    const [form, setForm] = useState({ modulo: filtros?.modulo || '', accion: filtros?.accion || '', fecha_desde: filtros?.fecha_desde || '', fecha_hasta: filtros?.fecha_hasta || '' });

    const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

    const colAccion = {
        crear:           { bg: '#dcfce7', color: '#166534' },
        editar:          { bg: '#dbeafe', color: '#1e40af' },
        eliminar:        { bg: '#fee2e2', color: '#991b1b' },
        aprobar:         { bg: '#d1fae5', color: '#065f46' },
        rechazar:        { bg: '#fef3c7', color: '#92400e' },
        realizar_backup: { bg: '#e0e7ff', color: '#3730a3' },
        descargar:       { bg: '#f3e8ff', color: '#6b21a8' },
        login:           { bg: '#e0f2fe', color: '#0369a1' },
        logout:          { bg: '#f3f4f6', color: '#6b7280' },
    };

    const sel = { padding: '0.375rem 0.625rem', border: '1.5px solid #d1d5db', borderRadius: '0.375rem', fontSize: '0.875rem' };
    const th  = { padding: '0.625rem 0.875rem', textAlign: 'left', fontSize: '0.75rem', fontWeight: '700', color: '#6b7280', textTransform: 'uppercase', letterSpacing: '0.05em', backgroundColor: '#f9fafb', borderBottom: '1px solid #e5e7eb' };
    const td  = { padding: '0.75rem 0.875rem', fontSize: '0.8125rem', borderBottom: '1px solid #f3f4f6', verticalAlign: 'middle' };

    return (
        <Layout titulo="Auditoria del Sistema">
            <h2 style={{ margin: '0 0 1.25rem', fontSize: '1.25rem', fontWeight: '700', color: '#1f2937' }}>Registro de Auditoria</h2>

            {/* Filtros */}
            <div style={{ backgroundColor: 'white', borderRadius: '0.75rem', padding: '1.25rem', boxShadow: '0 1px 4px rgba(0,0,0,0.06)', marginBottom: '1.25rem' }}>
                <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap', alignItems: 'flex-end' }}>
                    <div>
                        <label style={{ display: 'block', fontSize: '0.7rem', fontWeight: '700', color: '#9ca3af', textTransform: 'uppercase', marginBottom: '0.25rem' }}>Modulo</label>
                        <select value={form.modulo} onChange={e => set('modulo', e.target.value)} style={sel}>
                            <option value="">Todos</option>
                            {modulos?.map(m => <option key={m} value={m}>{m}</option>)}
                        </select>
                    </div>
                    <div>
                        <label style={{ display: 'block', fontSize: '0.7rem', fontWeight: '700', color: '#9ca3af', textTransform: 'uppercase', marginBottom: '0.25rem' }}>Accion</label>
                        <select value={form.accion} onChange={e => set('accion', e.target.value)} style={sel}>
                            <option value="">Todas</option>
                            {acciones?.map(a => <option key={a} value={a}>{a}</option>)}
                        </select>
                    </div>
                    <div>
                        <label style={{ display: 'block', fontSize: '0.7rem', fontWeight: '700', color: '#9ca3af', textTransform: 'uppercase', marginBottom: '0.25rem' }}>Desde</label>
                        <input type="date" value={form.fecha_desde} onChange={e => set('fecha_desde', e.target.value)} style={sel} />
                    </div>
                    <div>
                        <label style={{ display: 'block', fontSize: '0.7rem', fontWeight: '700', color: '#9ca3af', textTransform: 'uppercase', marginBottom: '0.25rem' }}>Hasta</label>
                        <input type="date" value={form.fecha_hasta} onChange={e => set('fecha_hasta', e.target.value)} style={sel} />
                    </div>
                    <button onClick={() => router.get('/auditoria', form)} style={{ backgroundColor: '#2563eb', color: 'white', padding: '0.375rem 1rem', borderRadius: '0.375rem', border: 'none', cursor: 'pointer', fontWeight: '600', fontSize: '0.875rem' }}>Filtrar</button>
                    <button onClick={() => { setForm({ modulo: '', accion: '', fecha_desde: '', fecha_hasta: '' }); router.get('/auditoria'); }} style={{ backgroundColor: '#f3f4f6', color: '#374151', padding: '0.375rem 0.75rem', borderRadius: '0.375rem', border: 'none', cursor: 'pointer', fontSize: '0.875rem' }}>Limpiar</button>
                </div>
            </div>

            <div style={{ backgroundColor: 'white', borderRadius: '0.75rem', boxShadow: '0 1px 4px rgba(0,0,0,0.08)', overflow: 'hidden' }}>
                <div style={{ overflowX: 'auto' }}>
                    <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                        <thead>
                            <tr>{['Fecha y hora', 'Usuario', 'Modulo', 'Accion', 'ID', 'Detalle'].map(h => <th key={h} style={th}>{h}</th>)}</tr>
                        </thead>
                        <tbody>
                            {registros.data.map(reg => {
                                const c = colAccion[reg.accion] || { bg: '#f3f4f6', color: '#374151' };
                                return (
                                    <tr key={reg.id} onMouseEnter={e => e.currentTarget.style.backgroundColor = '#f9fafb'} onMouseLeave={e => e.currentTarget.style.backgroundColor = 'transparent'}>
                                        <td style={{ ...td, whiteSpace: 'nowrap', fontSize: '0.75rem', color: '#6b7280' }}>{new Date(reg.created_at).toLocaleString('es-AR')}</td>
                                        <td style={{ ...td, fontWeight: '500', color: '#111827' }}>{reg.usuario?.name || <span style={{ color: '#9ca3af' }}>Sistema</span>}</td>
                                        <td style={td}><span style={{ backgroundColor: '#e0e7ff', color: '#3730a3', padding: '0.2rem 0.5rem', borderRadius: '0.25rem', fontSize: '0.7rem', fontWeight: '700' }}>{reg.modulo}</span></td>
                                        <td style={td}><span style={{ backgroundColor: c.bg, color: c.color, padding: '0.2rem 0.5rem', borderRadius: '0.25rem', fontSize: '0.7rem', fontWeight: '700' }}>{reg.accion}</span></td>
                                        <td style={{ ...td, color: '#9ca3af', fontSize: '0.75rem' }}>#{reg.registro_id || '—'}</td>
                                        <td style={td}>
                                            <Link href={`/auditoria/${reg.id}`} style={{ color: '#2563eb', fontSize: '0.8125rem', textDecoration: 'none', fontWeight: '500' }}>Ver →</Link>
                                        </td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                </div>
                {registros.data.length === 0 && <div style={{ padding: '3rem', textAlign: 'center', color: '#9ca3af' }}>No hay registros con los filtros aplicados.</div>}
                <div style={{ padding: '0.875rem 1rem', borderTop: '1px solid #e5e7eb', color: '#9ca3af', fontSize: '0.75rem', textAlign: 'right' }}>{registros.total} registros</div>
            </div>
        </Layout>
    );
}
