import { Link, router, usePage } from '@inertiajs/react';
import { useState } from 'react';

export default function Index() {
    const { documentos, filtros } = usePage().props;
    const flash = usePage().props.flash || {};

    const [buscar, setBuscar] = useState(filtros.buscar || '');

    const handleFiltro = (campo, valor) => {
        router.get('/documentos', { ...filtros, [campo]: valor || undefined, buscar });
    };

    const handleBuscar = (e) => {
        if (e.key === 'Enter') router.get('/documentos', { ...filtros, buscar });
    };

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
        <div style={{ minHeight: '100vh', backgroundColor: '#f9fafb' }}>
            <header style={{ backgroundColor: '#1f2937', color: 'white', padding: '1.5rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                    <h1 style={{ fontSize: '1.5rem', fontWeight: 'bold', margin: 0 }}>🎓 Gestión Escolar</h1>
                    <p style={{ margin: '0.5rem 0 0 0', fontSize: '0.875rem', opacity: 0.9 }}>Gestión Documental</p>
                </div>
                <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
                    <Link href="/dashboard" style={{ color: '#9ca3af', textDecoration: 'none', fontSize: '0.875rem' }}>Dashboard</Link>
                    <button onClick={() => router.post('/logout')} style={{ backgroundColor: '#ef4444', color: 'white', padding: '0.5rem 1rem', borderRadius: '0.375rem', border: 'none', cursor: 'pointer' }}>Cerrar sesión</button>
                </div>
            </header>

            <main style={{ maxWidth: '1200px', margin: '0 auto', padding: '2rem' }}>
                {flash.success && <div style={{ backgroundColor: '#dcfce7', color: '#166534', padding: '1rem', borderRadius: '0.375rem', marginBottom: '1rem' }}>✅ {flash.success}</div>}

                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
                    <h2 style={{ margin: 0, fontSize: '1.5rem', fontWeight: 'bold', color: '#1f2937' }}>Documentos</h2>
                    <Link href="/documentos/create" style={{ backgroundColor: '#2563eb', color: 'white', padding: '0.625rem 1.25rem', borderRadius: '0.375rem', textDecoration: 'none', fontWeight: '500' }}>
                        ➕ Nuevo Documento
                    </Link>
                </div>

                {/* Filtros */}
                <div style={{ backgroundColor: 'white', padding: '1.25rem', borderRadius: '0.5rem', boxShadow: '0 1px 3px rgba(0,0,0,0.1)', marginBottom: '1.5rem', display: 'flex', gap: '1rem', flexWrap: 'wrap', alignItems: 'flex-end' }}>
                    <div style={{ flex: '1', minWidth: '200px' }}>
                        <input type="text" value={buscar} onChange={e => setBuscar(e.target.value)} onKeyDown={handleBuscar}
                            placeholder="🔍 Buscar por título o número..." style={{ width: '100%', padding: '0.5rem', border: '1px solid #d1d5db', borderRadius: '0.375rem', boxSizing: 'border-box' }} />
                    </div>
                    <select value={filtros.tipo || ''} onChange={e => handleFiltro('tipo', e.target.value)}
                        style={{ padding: '0.5rem', border: '1px solid #d1d5db', borderRadius: '0.375rem' }}>
                        <option value="">Todos los tipos</option>
                        {['nota', 'expediente', 'acta', 'circular', 'resolucion'].map(t => <option key={t} value={t}>{t.charAt(0).toUpperCase() + t.slice(1)}</option>)}
                    </select>
                    <select value={filtros.estado || ''} onChange={e => handleFiltro('estado', e.target.value)}
                        style={{ padding: '0.5rem', border: '1px solid #d1d5db', borderRadius: '0.375rem' }}>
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
                            <div key={doc.id} style={{ backgroundColor: 'white', borderRadius: '0.5rem', boxShadow: '0 1px 3px rgba(0,0,0,0.1)', overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
                                <div style={{ padding: '1.25rem', flex: 1 }}>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.75rem' }}>
                                        <span style={{ fontSize: '1.75rem' }}>{tipoIconos[doc.tipo] || '📄'}</span>
                                        <span style={{ backgroundColor: col.bg, color: col.color, padding: '0.2rem 0.6rem', borderRadius: '0.25rem', fontSize: '0.7rem', fontWeight: '600' }}>
                                            {doc.estado}
                                        </span>
                                    </div>
                                    <p style={{ margin: '0 0 0.25rem', fontSize: '0.7rem', color: '#6b7280', fontFamily: 'monospace' }}>{doc.numero}</p>
                                    <h3 style={{ margin: '0 0 0.5rem', fontSize: '0.9375rem', fontWeight: '600', color: '#111827', lineHeight: 1.4 }}>{doc.titulo}</h3>
                                    {doc.descripcion && (
                                        <p style={{ margin: '0 0 0.75rem', fontSize: '0.8rem', color: '#6b7280', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
                                            {doc.descripcion}
                                        </p>
                                    )}
                                    <p style={{ margin: 0, fontSize: '0.75rem', color: '#9ca3af' }}>
                                        {new Date(doc.fecha_documento).toLocaleDateString('es-AR')} · {doc.creado_por?.name || 'Desconocido'}
                                    </p>
                                </div>
                                <div style={{ padding: '0.75rem 1.25rem', borderTop: '1px solid #e5e7eb', display: 'flex', gap: '0.5rem' }}>
                                    <Link href={`/documentos/${doc.id}`} style={{ flex: 1, textAlign: 'center', padding: '0.375rem', backgroundColor: '#f3f4f6', color: '#374151', borderRadius: '0.25rem', textDecoration: 'none', fontSize: '0.75rem', fontWeight: '500' }}>Ver</Link>
                                    <Link href={`/documentos/${doc.id}/edit`} style={{ flex: 1, textAlign: 'center', padding: '0.375rem', backgroundColor: '#dbeafe', color: '#1e40af', borderRadius: '0.25rem', textDecoration: 'none', fontSize: '0.75rem', fontWeight: '500' }}>Editar</Link>
                                    <button onClick={() => handleEliminar(doc.id)} style={{ flex: 1, padding: '0.375rem', backgroundColor: '#fee2e2', color: '#dc2626', borderRadius: '0.25rem', border: 'none', cursor: 'pointer', fontSize: '0.75rem', fontWeight: '500' }}>Eliminar</button>
                                </div>
                            </div>
                        );
                    })}
                </div>

                {documentos.data.length === 0 && (
                    <div style={{ backgroundColor: 'white', padding: '3rem', borderRadius: '0.5rem', textAlign: 'center', color: '#6b7280' }}>No hay documentos con los filtros aplicados.</div>
                )}
                <div style={{ marginTop: '1rem', color: '#6b7280', fontSize: '0.875rem', textAlign: 'right' }}>{documentos.total} documentos en total</div>
            </main>
        </div>
    );
}
