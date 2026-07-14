import { Link, router, usePage } from '@inertiajs/react';
import Layout from '../../Components/Layout';

export default function Index() {
    const { inscripciones, secciones, filtros } = usePage().props;

    const colEstado = {
        activa:    { bg: '#dcfce7', color: '#166534' },
        pendiente: { bg: '#fef3c7', color: '#92400e' },
        baja:      { bg: '#fee2e2', color: '#991b1b' },
    };

    const filtrar = (k, v) => router.get('/inscripciones', { ...filtros, [k]: v || undefined });
    const eliminar = (id) => { if (confirm('Dar de baja esta inscripcion?')) router.delete(`/inscripciones/${id}`); };

    const th = { padding: '0.625rem 0.875rem', textAlign: 'left', fontSize: '0.75rem', fontWeight: '700', color: '#6b7280', textTransform: 'uppercase', letterSpacing: '0.05em', backgroundColor: '#f9fafb', borderBottom: '1px solid #e5e7eb' };
    const td = { padding: '0.75rem 0.875rem', fontSize: '0.8125rem', borderBottom: '1px solid #f3f4f6' };

    return (
        <Layout titulo="Inscripciones">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
                <h2 style={{ margin: 0, fontSize: '1.25rem', fontWeight: '700', color: '#1f2937' }}>Inscripciones</h2>
                <Link href="/inscripciones/create" style={{ backgroundColor: '#2563eb', color: 'white', padding: '0.5rem 1.25rem', borderRadius: '0.5rem', textDecoration: 'none', fontWeight: '600', fontSize: '0.875rem' }}>+ Nueva Inscripcion</Link>
            </div>

            {/* Filtros */}
            <div style={{ backgroundColor: 'white', borderRadius: '0.75rem', padding: '1rem 1.25rem', boxShadow: '0 1px 4px rgba(0,0,0,0.06)', marginBottom: '1.25rem', display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
                <div>
                    <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: '600', color: '#6b7280', marginBottom: '0.25rem' }}>Seccion</label>
                    <select value={filtros?.seccion_id || ''} onChange={e => filtrar('seccion_id', e.target.value)}
                        style={{ padding: '0.375rem 0.625rem', border: '1.5px solid #d1d5db', borderRadius: '0.375rem', fontSize: '0.875rem', minWidth: '200px' }}>
                        <option value="">Todas</option>
                        {secciones?.map(s => <option key={s.id} value={s.id}>{s.grado}° {s.division} — {s.turno} ({s.ciclo_lectivo?.anio})</option>)}
                    </select>
                </div>
                <div>
                    <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: '600', color: '#6b7280', marginBottom: '0.25rem' }}>Estado</label>
                    <select value={filtros?.estado || ''} onChange={e => filtrar('estado', e.target.value)}
                        style={{ padding: '0.375rem 0.625rem', border: '1.5px solid #d1d5db', borderRadius: '0.375rem', fontSize: '0.875rem' }}>
                        <option value="">Todos</option>
                        <option value="activa">Activa</option>
                        <option value="pendiente">Pendiente</option>
                        <option value="baja">Baja</option>
                    </select>
                </div>
            </div>

            <div style={{ backgroundColor: 'white', borderRadius: '0.75rem', boxShadow: '0 1px 4px rgba(0,0,0,0.08)', overflow: 'hidden' }}>
                <div style={{ overflowX: 'auto' }}>
                    <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                        <thead>
                            <tr>{['Alumno', 'Seccion', 'Ciclo', 'Fecha', 'Estado', 'Obs.', 'Acciones'].map(h => <th key={h} style={th}>{h}</th>)}</tr>
                        </thead>
                        <tbody>
                            {inscripciones.data.map(ins => {
                                const c = colEstado[ins.estado] || {};
                                return (
                                    <tr key={ins.id}
                                        onMouseEnter={e => e.currentTarget.style.backgroundColor = '#f9fafb'}
                                        onMouseLeave={e => e.currentTarget.style.backgroundColor = 'transparent'}>
                                        <td style={{ ...td, fontWeight: '600', color: '#111827' }}>
                                            <Link href={`/alumnos/${ins.alumno_id}`} style={{ textDecoration: 'none', color: 'inherit' }}>
                                                {ins.alumno?.apellido}, {ins.alumno?.nombre}
                                            </Link>
                                            <div style={{ fontSize: '0.7rem', color: '#9ca3af' }}>{ins.alumno?.legajo}</div>
                                        </td>
                                        <td style={td}>
                                            <span style={{ backgroundColor: '#e0e7ff', color: '#3730a3', padding: '0.2rem 0.5rem', borderRadius: '0.25rem', fontSize: '0.75rem', fontWeight: '600' }}>
                                                {ins.seccion?.grado}° {ins.seccion?.division} — {ins.seccion?.turno}
                                            </span>
                                        </td>
                                        <td style={td}>{ins.seccion?.ciclo_lectivo?.anio}</td>
                                        <td style={{ ...td, color: '#6b7280', whiteSpace: 'nowrap' }}>{new Date(ins.fecha_inscripcion).toLocaleDateString('es-AR')}</td>
                                        <td style={td}>
                                            <span style={{ backgroundColor: c.bg, color: c.color, padding: '0.2rem 0.625rem', borderRadius: '9999px', fontSize: '0.75rem', fontWeight: '700' }}>
                                                {ins.estado?.charAt(0).toUpperCase() + ins.estado?.slice(1)}
                                            </span>
                                        </td>
                                        <td style={{ ...td, color: '#6b7280', maxWidth: '160px' }}>
                                            <span style={{ display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden', fontSize: '0.75rem' }}>
                                                {ins.observaciones || '—'}
                                            </span>
                                        </td>
                                        <td style={td}>
                                            {ins.estado === 'activa' && (
                                                <button onClick={() => eliminar(ins.id)} style={{ backgroundColor: '#fee2e2', color: '#dc2626', padding: '0.25rem 0.5rem', borderRadius: '0.25rem', border: 'none', cursor: 'pointer', fontSize: '0.75rem', fontWeight: '500' }}>
                                                    Dar de baja
                                                </button>
                                            )}
                                        </td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                </div>
                {inscripciones.data.length === 0 && <div style={{ padding: '3rem', textAlign: 'center', color: '#9ca3af' }}>No hay inscripciones con los filtros aplicados.</div>}
                <div style={{ padding: '0.875rem 1rem', borderTop: '1px solid #e5e7eb', fontSize: '0.75rem', color: '#9ca3af', textAlign: 'right' }}>{inscripciones.total} inscripciones</div>
            </div>
        </Layout>
    );
}
