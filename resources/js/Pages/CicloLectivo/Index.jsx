import { Link, router, usePage } from '@inertiajs/react';
import Layout from '../../Components/Layout';
import { PERIODOS_EDITABLES } from '../../constants/periodos';

export default function Index() {
    const { ciclos, auth } = usePage().props;
    const esDirector = auth?.user?.role?.nombre === 'DIRECTOR';

    const colEstado = {
        activo:      { bg: '#dcfce7', color: '#166534', label: 'Activo' },
        preparacion: { bg: '#fef3c7', color: '#92400e', label: 'En preparacion' },
        cerrado:     { bg: '#f3f4f6', color: '#6b7280', label: 'Cerrado' },
    };

    const cerrarPeriodo  = (id, periodo) => { if (confirm(`Cerrar el periodo "${periodo}"? No se podran editar calificaciones.`)) router.post(`/ciclos-lectivos/${id}/cerrar-periodo`, { periodo }); };
    const reabrirPeriodo = (id, periodo) => {
        const motivo = prompt(`Motivo para reabrir el periodo "${periodo}" (queda registrado en auditoria):`);
        if (motivo) router.post(`/ciclos-lectivos/${id}/reabrir-periodo`, { periodo, motivo });
    };
    const cerrarCiclo    = (id) => { if (confirm('Cerrar el ciclo lectivo? Esta accion no se puede deshacer.')) router.post(`/ciclos-lectivos/${id}/cerrar`); };
    const activarCiclo   = (id) => { if (confirm('Activar este ciclo lectivo? Debe no haber otro ciclo activo.')) router.post(`/ciclos-lectivos/${id}/activar`); };

    return (
        <Layout titulo="Ciclos Lectivos">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
                <h2 style={{ margin: 0, fontSize: '1.25rem', fontWeight: '700', color: '#1f2937' }}>Ciclos Lectivos</h2>
                {esDirector && (
                    <Link href="/ciclos-lectivos/create" style={{ backgroundColor: '#2563eb', color: 'white', padding: '0.5rem 1.25rem', borderRadius: '0.5rem', textDecoration: 'none', fontWeight: '600', fontSize: '0.875rem' }}>+ Nuevo Ciclo</Link>
                )}
            </div>

            <div style={{ display: 'grid', gap: '1.25rem' }}>
                {ciclos.map(ciclo => {
                    const c = colEstado[ciclo.estado] || colEstado.cerrado;
                    const periodosCerrados = ciclo.periodos_cerrados || [];
                    return (
                        <div key={ciclo.id} style={{ backgroundColor: 'white', borderRadius: '0.75rem', boxShadow: '0 1px 4px rgba(0,0,0,0.08)', overflow: 'hidden' }}>
                            {/* Header */}
                            <div style={{ padding: '1.25rem 1.5rem', borderBottom: '1px solid #f3f4f6', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.75rem' }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                                    <h3 style={{ margin: 0, fontSize: '1.25rem', fontWeight: '800', color: '#111827' }}>Ciclo {ciclo.anio}</h3>
                                    <span style={{ backgroundColor: c.bg, color: c.color, padding: '0.25rem 0.75rem', borderRadius: '9999px', fontWeight: '700', fontSize: '0.8rem' }}>{c.label}</span>
                                </div>
                                <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                                    <span style={{ fontSize: '0.8125rem', color: '#9ca3af' }}>
                                        {new Date(ciclo.fecha_inicio).toLocaleDateString('es-AR')} — {new Date(ciclo.fecha_fin).toLocaleDateString('es-AR')}
                                    </span>
                                    {esDirector && (
                                        <Link href={`/ciclos-lectivos/${ciclo.id}/edit`} style={{ backgroundColor: '#eff6ff', color: '#2563eb', padding: '0.25rem 0.75rem', borderRadius: '0.375rem', textDecoration: 'none', fontWeight: '600', fontSize: '0.75rem' }}>
                                            Editar
                                        </Link>
                                    )}
                                    {ciclo.estado === 'preparacion' && esDirector && (
                                        <button onClick={() => activarCiclo(ciclo.id)} style={{ backgroundColor: '#dcfce7', color: '#166534', padding: '0.25rem 0.75rem', border: 'none', borderRadius: '0.375rem', cursor: 'pointer', fontWeight: '600', fontSize: '0.75rem' }}>
                                            Activar
                                        </button>
                                    )}
                                    {ciclo.estado === 'activo' && esDirector && (
                                        <button onClick={() => cerrarCiclo(ciclo.id)} style={{ backgroundColor: '#fee2e2', color: '#dc2626', padding: '0.25rem 0.75rem', border: 'none', borderRadius: '0.375rem', cursor: 'pointer', fontWeight: '600', fontSize: '0.75rem' }}>
                                            Cerrar ciclo
                                        </button>
                                    )}
                                </div>
                            </div>

                            {/* Periodos */}
                            <div style={{ padding: '1rem 1.5rem' }}>
                                <p style={{ margin: '0 0 0.75rem', fontSize: '0.75rem', fontWeight: '700', color: '#9ca3af', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Periodos</p>
                                <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                                    {Object.entries(PERIODOS_EDITABLES).map(([key, label]) => {
                                        const cerrado = periodosCerrados.includes(key);
                                        return (
                                            <div key={key} style={{ display: 'flex', alignItems: 'center', gap: '0.375rem', backgroundColor: cerrado ? '#f9fafb' : '#f0fdf4', border: `1px solid ${cerrado ? '#e5e7eb' : '#bbf7d0'}`, borderRadius: '0.5rem', padding: '0.375rem 0.625rem' }}>
                                                <span style={{ fontSize: '0.8125rem', fontWeight: '600', color: cerrado ? '#6b7280' : '#166534' }}>{label}</span>
                                                {ciclo.estado === 'activo' && esDirector && (
                                                    <button
                                                        onClick={() => cerrado ? reabrirPeriodo(ciclo.id, key) : cerrarPeriodo(ciclo.id, key)}
                                                        style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: '0.65rem', color: cerrado ? '#2563eb' : '#dc2626', fontWeight: '700', padding: '0 0.125rem' }}>
                                                        {cerrado ? 'Abrir' : 'Cerrar'}
                                                    </button>
                                                )}
                                            </div>
                                        );
                                    })}
                                </div>

                                {(ciclo.periodos || []).some(p => p.personalizado) && (
                                    <>
                                        <p style={{ margin: '1rem 0 0.75rem', fontSize: '0.75rem', fontWeight: '700', color: '#9ca3af', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Etapas personalizadas</p>
                                        <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                                            {ciclo.periodos.filter(p => p.personalizado).map(p => (
                                                <div key={p.id} style={{ backgroundColor: p.cerrado ? '#f9fafb' : '#eff6ff', border: `1px solid ${p.cerrado ? '#e5e7eb' : '#bfdbfe'}`, borderRadius: '0.5rem', padding: '0.375rem 0.625rem' }}>
                                                    <span style={{ fontSize: '0.8125rem', fontWeight: '600', color: p.cerrado ? '#6b7280' : '#1d4ed8' }}>{p.etiqueta}</span>
                                                </div>
                                            ))}
                                        </div>
                                    </>
                                )}
                            </div>

                        </div>
                    );
                })}

                {ciclos.length === 0 && (
                    <div style={{ backgroundColor: 'white', padding: '3rem', borderRadius: '0.75rem', textAlign: 'center', color: '#9ca3af', boxShadow: '0 1px 4px rgba(0,0,0,0.06)' }}>
                        <p style={{ fontSize: '2rem', margin: '0 0 0.5rem' }}>📅</p>
                        <p style={{ margin: '0 0 1rem' }}>No hay ciclos lectivos creados.</p>
                        {esDirector && (
                            <Link href="/ciclos-lectivos/create" style={{ backgroundColor: '#2563eb', color: 'white', padding: '0.5rem 1.25rem', borderRadius: '0.5rem', textDecoration: 'none', fontWeight: '600' }}>Crear primer ciclo</Link>
                        )}
                    </div>
                )}
            </div>
        </Layout>
    );
}
