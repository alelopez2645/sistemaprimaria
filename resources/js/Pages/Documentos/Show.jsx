import { Link, router, usePage } from '@inertiajs/react';

export default function Show() {
    const { documento } = usePage().props;

    const tipoIconos   = { nota: '📄', expediente: '📁', acta: '📋', circular: '📢', resolucion: '⚖️' };
    const estadoColores = {
        borrador:  { bg: '#f3f4f6', color: '#6b7280' },
        activo:    { bg: '#dcfce7', color: '#166534' },
        archivado: { bg: '#e5e7eb', color: '#374151' },
    };

    const col = estadoColores[documento.estado] || {};

    const handleEliminar = () => {
        if (confirm('¿Eliminar este documento? Esta acción no se puede deshacer.')) {
            router.delete(`/documentos/${documento.id}`);
        }
    };

    return (
        <div style={{ minHeight: '100vh', backgroundColor: '#f9fafb' }}>
            <header style={{ backgroundColor: '#1f2937', color: 'white', padding: '1.5rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                    <h1 style={{ fontSize: '1.5rem', fontWeight: 'bold', margin: 0 }}>🎓 Gestión Escolar</h1>
                    <p style={{ margin: '0.5rem 0 0 0', fontSize: '0.875rem', opacity: 0.9 }}>Detalle de Documento</p>
                </div>
                <button onClick={() => router.post('/logout')} style={{ backgroundColor: '#ef4444', color: 'white', padding: '0.5rem 1rem', borderRadius: '0.375rem', border: 'none', cursor: 'pointer' }}>Cerrar sesión</button>
            </header>

            <main style={{ maxWidth: '800px', margin: '0 auto', padding: '2rem' }}>
                <Link href="/documentos" style={{ color: '#2563eb', textDecoration: 'none', display: 'inline-block', marginBottom: '1.5rem' }}>← Volver a Documentos</Link>

                <div style={{ backgroundColor: 'white', borderRadius: '0.5rem', boxShadow: '0 1px 3px rgba(0,0,0,0.1)', overflow: 'hidden' }}>
                    {/* Header */}
                    <div style={{ padding: '2rem', borderBottom: '1px solid #e5e7eb', display: 'flex', gap: '1.5rem', alignItems: 'flex-start' }}>
                        <span style={{ fontSize: '3rem' }}>{tipoIconos[documento.tipo] || '📄'}</span>
                        <div style={{ flex: 1 }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.5rem' }}>
                                <span style={{ fontFamily: 'monospace', fontSize: '0.8rem', backgroundColor: '#f3f4f6', padding: '0.2rem 0.6rem', borderRadius: '0.25rem', color: '#374151' }}>{documento.numero}</span>
                                <span style={{ backgroundColor: col.bg, color: col.color, padding: '0.25rem 0.75rem', borderRadius: '9999px', fontSize: '0.75rem', fontWeight: '600' }}>
                                    {documento.estado.charAt(0).toUpperCase() + documento.estado.slice(1)}
                                </span>
                            </div>
                            <h2 style={{ margin: '0.5rem 0', fontSize: '1.375rem', fontWeight: 'bold', color: '#111827' }}>{documento.titulo}</h2>
                            <p style={{ margin: 0, fontSize: '0.875rem', color: '#6b7280' }}>
                                Tipo: <strong style={{ textTransform: 'capitalize', color: '#374151' }}>{documento.tipo}</strong> ·
                                Fecha: <strong style={{ color: '#374151' }}>{new Date(documento.fecha_documento).toLocaleDateString('es-AR')}</strong> ·
                                Creado por: <strong style={{ color: '#374151' }}>{documento.creado_por?.name || 'Desconocido'}</strong>
                            </p>
                        </div>
                    </div>

                    {/* Contenido */}
                    {documento.descripcion && (
                        <div style={{ padding: '2rem', borderBottom: '1px solid #e5e7eb' }}>
                            <h3 style={{ margin: '0 0 0.75rem', fontSize: '0.875rem', fontWeight: '600', color: '#6b7280', textTransform: 'uppercase' }}>Descripción</h3>
                            <p style={{ margin: 0, color: '#374151', lineHeight: 1.7, whiteSpace: 'pre-wrap' }}>{documento.descripcion}</p>
                        </div>
                    )}

                    {/* Archivo adjunto */}
                    {documento.archivo_url && (
                        <div style={{ padding: '1.5rem 2rem', borderBottom: '1px solid #e5e7eb', backgroundColor: '#f8fafc' }}>
                            <a href={`/storage/${documento.archivo_url}`} target="_blank" rel="noreferrer"
                                style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', color: '#2563eb', fontWeight: '500', textDecoration: 'none' }}>
                                📎 Ver archivo adjunto
                            </a>
                        </div>
                    )}

                    {/* Acciones */}
                    <div style={{ padding: '1.25rem 2rem', display: 'flex', gap: '0.75rem' }}>
                        <Link href={`/documentos/${documento.id}/edit`}
                            style={{ padding: '0.5rem 1.25rem', backgroundColor: '#2563eb', color: 'white', borderRadius: '0.375rem', textDecoration: 'none', fontWeight: '500', fontSize: '0.875rem' }}>
                            ✏️ Editar
                        </Link>
                        <button onClick={handleEliminar}
                            style={{ padding: '0.5rem 1.25rem', backgroundColor: '#fee2e2', color: '#dc2626', border: 'none', borderRadius: '0.375rem', cursor: 'pointer', fontWeight: '500', fontSize: '0.875rem' }}>
                            🗑️ Eliminar
                        </button>
                    </div>
                </div>

                <p style={{ marginTop: '1rem', fontSize: '0.75rem', color: '#9ca3af', textAlign: 'right' }}>
                    Creado: {new Date(documento.created_at).toLocaleString('es-AR')} ·
                    Última modificación: {new Date(documento.updated_at).toLocaleString('es-AR')}
                </p>
            </main>
        </div>
    );
}
