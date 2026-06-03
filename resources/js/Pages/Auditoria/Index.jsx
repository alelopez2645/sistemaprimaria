import { Link, router, usePage } from '@inertiajs/react';
import { useState } from 'react';

export default function Index() {
    const { registros, modulos, acciones, filtros } = usePage().props;

    const [form, setForm] = useState({
        modulo:      filtros.modulo      || '',
        accion:      filtros.accion      || '',
        fecha_desde: filtros.fecha_desde || '',
        fecha_hasta: filtros.fecha_hasta || '',
    });

    const handleFiltrar = () => {
        router.get('/auditoria', form);
    };

    const handleLimpiar = () => {
        setForm({ modulo: '', accion: '', fecha_desde: '', fecha_hasta: '' });
        router.get('/auditoria');
    };

    const accionColores = {
        crear:           { bg: '#dcfce7', color: '#166534' },
        editar:          { bg: '#dbeafe', color: '#1e40af' },
        eliminar:        { bg: '#fee2e2', color: '#991b1b' },
        aprobar:         { bg: '#d1fae5', color: '#065f46' },
        rechazar:        { bg: '#fef3c7', color: '#92400e' },
        realizar_backup: { bg: '#e0e7ff', color: '#3730a3' },
        descargar:       { bg: '#f3e8ff', color: '#6b21a8' },
    };

    const selectStyle = { width: '100%', padding: '0.5rem', border: '1px solid #d1d5db', borderRadius: '0.375rem', fontSize: '0.875rem' };
    const labelStyle  = { display: 'block', marginBottom: '0.375rem', fontWeight: '500', color: '#374151', fontSize: '0.75rem', textTransform: 'uppercase' };

    return (
        <div style={{ minHeight: '100vh', backgroundColor: '#f9fafb' }}>
            <header style={{ backgroundColor: '#1f2937', color: 'white', padding: '1.5rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                    <h1 style={{ fontSize: '1.5rem', fontWeight: 'bold', margin: 0 }}>🎓 Gestión Escolar</h1>
                    <p style={{ margin: '0.5rem 0 0 0', fontSize: '0.875rem', opacity: 0.9 }}>Auditoría del Sistema</p>
                </div>
                <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
                    <Link href="/dashboard" style={{ color: '#9ca3af', textDecoration: 'none', fontSize: '0.875rem' }}>Dashboard</Link>
                    <button onClick={() => router.post('/logout')} style={{ backgroundColor: '#ef4444', color: 'white', padding: '0.5rem 1rem', borderRadius: '0.375rem', border: 'none', cursor: 'pointer' }}>
                        Cerrar sesión
                    </button>
                </div>
            </header>

            <main style={{ maxWidth: '1300px', margin: '0 auto', padding: '2rem' }}>
                <h2 style={{ fontSize: '1.5rem', fontWeight: 'bold', color: '#1f2937', marginBottom: '1.5rem' }}>
                    🔍 Registro de Auditoría
                </h2>

                {/* Filtros */}
                <div style={{ backgroundColor: 'white', padding: '1.5rem', borderRadius: '0.5rem', boxShadow: '0 1px 3px rgba(0,0,0,0.1)', marginBottom: '1.5rem' }}>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: '1rem', marginBottom: '1rem' }}>
                        <div>
                            <label style={labelStyle}>Módulo</label>
                            <select value={form.modulo} onChange={e => setForm({ ...form, modulo: e.target.value })} style={selectStyle}>
                                <option value="">Todos</option>
                                {modulos.map(m => <option key={m} value={m}>{m}</option>)}
                            </select>
                        </div>
                        <div>
                            <label style={labelStyle}>Acción</label>
                            <select value={form.accion} onChange={e => setForm({ ...form, accion: e.target.value })} style={selectStyle}>
                                <option value="">Todas</option>
                                {acciones.map(a => <option key={a} value={a}>{a}</option>)}
                            </select>
                        </div>
                        <div>
                            <label style={labelStyle}>Desde</label>
                            <input type="date" value={form.fecha_desde} onChange={e => setForm({ ...form, fecha_desde: e.target.value })} style={selectStyle} />
                        </div>
                        <div>
                            <label style={labelStyle}>Hasta</label>
                            <input type="date" value={form.fecha_hasta} onChange={e => setForm({ ...form, fecha_hasta: e.target.value })} style={selectStyle} />
                        </div>
                    </div>
                    <div style={{ display: 'flex', gap: '0.75rem' }}>
                        <button onClick={handleFiltrar} style={{ backgroundColor: '#2563eb', color: 'white', padding: '0.5rem 1.25rem', borderRadius: '0.375rem', border: 'none', cursor: 'pointer', fontWeight: '500' }}>
                            Filtrar
                        </button>
                        <button onClick={handleLimpiar} style={{ backgroundColor: '#e5e7eb', color: '#374151', padding: '0.5rem 1.25rem', borderRadius: '0.375rem', border: 'none', cursor: 'pointer' }}>
                            Limpiar
                        </button>
                    </div>
                </div>

                {/* Tabla */}
                <div style={{ backgroundColor: 'white', borderRadius: '0.5rem', boxShadow: '0 1px 3px rgba(0,0,0,0.1)', overflow: 'hidden' }}>
                    <div style={{ overflowX: 'auto' }}>
                        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                            <thead>
                                <tr style={{ backgroundColor: '#f3f4f6' }}>
                                    {['Fecha y hora', 'Usuario', 'Módulo', 'Acción', 'ID Registro', 'Detalle'].map(h => (
                                        <th key={h} style={{ padding: '0.875rem 1rem', textAlign: 'left', fontWeight: '600', color: '#374151', fontSize: '0.8rem', whiteSpace: 'nowrap' }}>{h}</th>
                                    ))}
                                </tr>
                            </thead>
                            <tbody>
                                {registros.data.map(reg => {
                                    const col = accionColores[reg.accion] || { bg: '#f3f4f6', color: '#374151' };
                                    return (
                                        <tr key={reg.id} style={{ borderTop: '1px solid #e5e7eb' }}
                                            onMouseEnter={e => e.currentTarget.style.backgroundColor = '#f9fafb'}
                                            onMouseLeave={e => e.currentTarget.style.backgroundColor = 'transparent'}>
                                            <td style={{ padding: '0.875rem 1rem', fontSize: '0.8rem', color: '#374151', whiteSpace: 'nowrap' }}>
                                                {new Date(reg.created_at).toLocaleString('es-AR')}
                                            </td>
                                            <td style={{ padding: '0.875rem 1rem', fontSize: '0.875rem', color: '#111827' }}>
                                                {reg.usuario?.name || <span style={{ color: '#9ca3af' }}>Sistema</span>}
                                            </td>
                                            <td style={{ padding: '0.875rem 1rem' }}>
                                                <span style={{ backgroundColor: '#e0e7ff', color: '#3730a3', padding: '0.2rem 0.6rem', borderRadius: '0.25rem', fontSize: '0.75rem', fontWeight: '600' }}>
                                                    {reg.modulo}
                                                </span>
                                            </td>
                                            <td style={{ padding: '0.875rem 1rem' }}>
                                                <span style={{ backgroundColor: col.bg, color: col.color, padding: '0.2rem 0.6rem', borderRadius: '0.25rem', fontSize: '0.75rem', fontWeight: '600' }}>
                                                    {reg.accion}
                                                </span>
                                            </td>
                                            <td style={{ padding: '0.875rem 1rem', fontSize: '0.875rem', color: '#6b7280' }}>
                                                #{reg.registro_id || '—'}
                                            </td>
                                            <td style={{ padding: '0.875rem 1rem' }}>
                                                <Link href={`/auditoria/${reg.id}`} style={{ color: '#2563eb', textDecoration: 'none', fontSize: '0.8rem' }}>
                                                    Ver detalle →
                                                </Link>
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>
                    {registros.data.length === 0 && (
                        <div style={{ padding: '3rem', textAlign: 'center', color: '#6b7280' }}>No hay registros de auditoría con los filtros aplicados.</div>
                    )}
                    <div style={{ padding: '1rem', borderTop: '1px solid #e5e7eb', color: '#6b7280', fontSize: '0.875rem', textAlign: 'right' }}>
                        {registros.total} registros en total
                    </div>
                </div>
            </main>
        </div>
    );
}
