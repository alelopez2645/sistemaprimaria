import { Link, router, usePage } from '@inertiajs/react';
import { useState } from 'react';
import Layout from '../../Components/Layout';

export default function Index() {
    const { documentos, filtros } = usePage().props;

    const [buscar, setBuscar] = useState(filtros.buscar || '');

    const handleFiltro = (campo, valor) => {
        router.get('/documentos', { ...filtros, [campo]: valor || undefined, buscar }, { preserveState: true, preserveScroll: true });
    };

    const handleBuscar = (e) => {
        if (e.key === 'Enter') router.get('/documentos', { ...filtros, buscar }, { preserveState: true, preserveScroll: true });
    };

    const paramsLimpios = Object.fromEntries(
        Object.entries({ ...filtros, buscar }).filter(([, v]) => v)
    );
    const paramsExportar = new URLSearchParams(paramsLimpios).toString();

    const tipoIconos = { nota: '📄', expediente: '📁', acta: '📋', circular: '📢', resolucion: '⚖️' };
    const estadoColores = {
        borrador:  { bg: '#f3f4f6', color: '#6b7280' },
        activo:    { bg: '#dcfce7', color: '#166534' },
        archivado: { bg: '#e5e7eb', color: '#374151' },
    };

    const handleEliminar = (id) => {
        if (confirm('¿Eliminar este documento? Esta acción no se puede deshacer.')) {
            router.delete(`/documentos/${id}`);
        }
    };

    return (
        <Layout titulo="Documentos">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem', flexWrap: 'wrap', gap: '0.75rem' }}>
                <h2 style={{ margin: 0, fontSize: '1.25rem', fontWeight: '700', color: '#1f2937' }}>Documentos</h2>
                <div style={{ display: 'flex', gap: '0.5rem' }}>
                    <a href={`/documentos/exportar/excel?${paramsExportar}`} style={{ backgroundColor: '#16a34a', color: 'white', padding: '0.5rem 1rem', borderRadius: '0.5rem', textDecoration: 'none', fontWeight: '600', fontSize: '0.8125rem', display: 'inline-flex', alignItems: 'center', gap: '0.375rem' }}>⬇ Excel</a>
                    <a href={`/documentos/exportar/pdf?${paramsExportar}`} style={{ backgroundColor: '#dc2626', color: 'white', padding: '0.5rem 1rem', borderRadius: '0.5rem', textDecoration: 'none', fontWeight: '600', fontSize: '0.8125rem', display: 'inline-flex', alignItems: 'center', gap: '0.375rem' }}>⬇ PDF</a>
                    <Link href="/documentos/create" style={{ backgroundColor: '#2563eb', color: 'white', padding: '0.5rem 1.25rem', borderRadius: '0.5rem', textDecoration: 'none', fontWeight: '600', fontSize: '0.875rem' }}>
                        + Nuevo Documento
                    </Link>
                </div>
            </div>

            {/* Filtros */}
            <div style={{ backgroundColor: 'white', padding: '1.25rem', borderRadius: '0.75rem', boxShadow: '0 1px 4px rgba(0,0,0,0.08)', marginBottom: '1.25rem', display: 'flex', gap: '1rem', flexWrap: 'wrap', alignItems: 'flex-end' }}>
                <div style={{ flex: '1', minWidth: '220px' }}>
                    <input
                        type="text"
                        value={buscar}
                        onChange={e => setBuscar(e.target.value)}
                        onKeyDown={handleBuscar}
                        placeholder="🔍 Buscar por título o número..."
                        style={{ width: '100%', padding: '0.5rem 0.75rem', border: '1.5px solid #d1d5db', borderRadius: '0.5rem', boxSizing: 'border-box', fontSize: '0.875rem' }}
                    />
                </div>
                <select value={filtros.tipo || ''} onChange={e => handleFiltro('tipo', e.target.value)}
                    style={{ padding: '0.5rem 0.75rem', border: '1.5px solid #d1d5db', borderRadius: '0.5rem', fontSize: '0.875rem', backgroundColor: 'white' }}>
                    <option value="">Todos los tipos</option>
                    {['nota', 'expediente', 'acta', 'circular', 'resolucion'].map(t => <option key={t} value={t}>{t.charAt(0).toUpperCase() + t.slice(1)}</option>)}
                </select>
                <select value={filtros.estado || ''} onChange={e => handleFiltro('estado', e.target.value)}
                    style={{ padding: '0.5rem 0.75rem', border: '1.5px solid #d1d5db', borderRadius: '0.5rem', fontSize: '0.875rem', backgroundColor: 'white' }}>
                    <option value="">Todos los estados</option>
                    <option value="borrador">Borrador</option>
                    <option value="activo">Activo</option>
                    <option value="archivado">Archivado</option>
                </select>
            </div>

            {/* Grilla de documentos */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '1rem' }}>
                {documentos.data.map(doc => {
                    const col = estadoColores[doc.estado] || {};
                    return (
                        <div key={doc.id} style={{ backgroundColor: 'white', borderRadius: '0.75rem', boxShadow: '0 1px 4px rgba(0,0,0,0.08)', overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
                            <div style={{ padding: '1.25rem', flex: 1 }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.75rem' }}>
                                    <span style={{ fontSize: '1.75rem' }}>{tipoIconos[doc.tipo] || '📄'}</span>
                                    <span style={{ backgroundColor: col.bg, color: col.color, padding: '0.2rem 0.625rem', borderRadius: '9999px', fontSize: '0.75rem', fontWeight: '600' }}>
                                        {doc.estado}
                                    </span>
                                </div>
                                <p style={{ margin: '0 0 0.25rem', fontSize: '0.7rem', color: '#9ca3af' }}><code style={{ backgroundColor: '#f3f4f6', padding: '0.125rem 0.375rem', borderRadius: '0.25rem' }}>{doc.numero}</code></p>
                                <h3 style={{ margin: '0 0 0.5rem', fontSize: '0.9375rem', fontWeight: '700', color: '#111827', lineHeight: 1.4 }}>{doc.titulo}</h3>
                                {doc.descripcion && (
                                    <p style={{ margin: '0 0 0.75rem', fontSize: '0.8rem', color: '#6b7280', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
                                        {doc.descripcion}
                                    </p>
                                )}
                                <p style={{ margin: 0, fontSize: '0.75rem', color: '#9ca3af' }}>
                                    {new Date(doc.fecha_documento).toLocaleDateString('es-AR')} · {doc.creado_por?.name || 'Desconocido'}
                                </p>
                            </div>
                            <div style={{ padding: '0.75rem 1.25rem', borderTop: '1px solid #f3f4f6', display: 'flex', gap: '0.5rem' }}>
                                <Link href={`/documentos/${doc.id}`} style={{ flex: 1, textAlign: 'center', padding: '0.375rem', backgroundColor: '#e0e7ff', color: '#3730a3', borderRadius: '0.25rem', textDecoration: 'none', fontSize: '0.75rem', fontWeight: '500' }}>Ver</Link>
                                <Link href={`/documentos/${doc.id}/edit`} style={{ flex: 1, textAlign: 'center', padding: '0.375rem', backgroundColor: '#dcfce7', color: '#166534', borderRadius: '0.25rem', textDecoration: 'none', fontSize: '0.75rem', fontWeight: '500' }}>Editar</Link>
                                <button onClick={() => handleEliminar(doc.id)} style={{ flex: 1, padding: '0.375rem', backgroundColor: '#fee2e2', color: '#dc2626', borderRadius: '0.25rem', border: 'none', cursor: 'pointer', fontSize: '0.75rem', fontWeight: '500' }}>Eliminar</button>
                            </div>
                        </div>
                    );
                })}
            </div>

            {documentos.data.length === 0 && (
                <div style={{ backgroundColor: 'white', borderRadius: '0.75rem', padding: '3rem', textAlign: 'center', color: '#9ca3af' }}>
                    <p style={{ fontSize: '2rem', margin: '0 0 0.5rem' }}>🗂️</p>
                    <p style={{ margin: 0 }}>No hay documentos con los filtros aplicados.</p>
                </div>
            )}
            <div style={{ marginTop: '1rem', color: '#9ca3af', fontSize: '0.75rem', textAlign: 'right' }}>{documentos.total} documentos en total</div>
        </Layout>
    );
}
