import { Link, router, usePage } from '@inertiajs/react';
import Layout from '../../Components/Layout';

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

    const card = { backgroundColor: 'white', borderRadius: '0.75rem', boxShadow: '0 1px 4px rgba(0,0,0,0.08)', overflow: 'hidden' };

    return (
        <Layout titulo="Detalle de Documento" volver="/documentos">
            <div style={{ maxWidth: '780px' }}>
                <div style={card}>
                    {/* Header */}
                    <div style={{ padding: '1.5rem 2rem', borderBottom: '1px solid #f3f4f6', display: 'flex', gap: '1.25rem', alignItems: 'flex-start' }}>
                        <span style={{ fontSize: '2.5rem' }}>{tipoIconos[documento.tipo] || '📄'}</span>
                        <div style={{ flex: 1 }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.375rem', gap: '0.75rem', flexWrap: 'wrap' }}>
                                <code style={{ fontSize: '0.75rem', backgroundColor: '#f3f4f6', padding: '0.125rem 0.5rem', borderRadius: '0.25rem', color: '#374151' }}>{documento.numero}</code>
                                <span style={{ backgroundColor: col.bg, color: col.color, padding: '0.25rem 0.75rem', borderRadius: '9999px', fontSize: '0.75rem', fontWeight: '700' }}>
                                    {documento.estado.charAt(0).toUpperCase() + documento.estado.slice(1)}
                                </span>
                            </div>
                            <h2 style={{ margin: '0.25rem 0', fontSize: '1.25rem', fontWeight: '700', color: '#111827' }}>{documento.titulo}</h2>
                            <p style={{ margin: 0, fontSize: '0.875rem', color: '#6b7280' }}>
                                Tipo: <strong style={{ textTransform: 'capitalize', color: '#374151' }}>{documento.tipo}</strong>
                                {' · '}Fecha: <strong style={{ color: '#374151' }}>{new Date(documento.fecha_documento).toLocaleDateString('es-AR')}</strong>
                                {' · '}Creado por: <strong style={{ color: '#374151' }}>{documento.creado_por?.name || 'Desconocido'}</strong>
                            </p>
                        </div>
                    </div>

                    {/* Descripción */}
                    {documento.descripcion && (
                        <div style={{ padding: '1.5rem 2rem', borderBottom: '1px solid #f3f4f6' }}>
                            <p style={{ margin: '0 0 0.75rem', fontSize: '0.75rem', fontWeight: '700', color: '#9ca3af', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Descripción</p>
                            <p style={{ margin: 0, color: '#374151', lineHeight: 1.7, whiteSpace: 'pre-wrap' }}>{documento.descripcion}</p>
                        </div>
                    )}

                    {/* Archivo adjunto */}
                    {documento.archivo_url && (
                        <div style={{ padding: '1.25rem 2rem', borderBottom: '1px solid #f3f4f6', backgroundColor: '#f9fafb' }}>
                            <a href={`/documentos/${documento.id}/descargar`}
                                style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', color: '#2563eb', fontWeight: '600', textDecoration: 'none', fontSize: '0.875rem' }}>
                                📎 Descargar archivo adjunto
                            </a>
                        </div>
                    )}

                    {/* Acciones */}
                    <div style={{ padding: '1.25rem 2rem', display: 'flex', gap: '0.75rem' }}>
                        <Link href={`/documentos/${documento.id}/edit`}
                            style={{ backgroundColor: '#dcfce7', color: '#166534', padding: '0.5rem 1.25rem', borderRadius: '0.375rem', textDecoration: 'none', fontWeight: '600', fontSize: '0.8125rem' }}>
                            Editar
                        </Link>
                        <button onClick={handleEliminar}
                            style={{ backgroundColor: '#fee2e2', color: '#dc2626', padding: '0.5rem 1.25rem', border: 'none', borderRadius: '0.375rem', cursor: 'pointer', fontWeight: '600', fontSize: '0.8125rem' }}>
                            Eliminar
                        </button>
                    </div>
                </div>

                <p style={{ marginTop: '1rem', fontSize: '0.75rem', color: '#9ca3af', textAlign: 'right' }}>
                    Creado: {new Date(documento.created_at).toLocaleString('es-AR')} · Última modificación: {new Date(documento.updated_at).toLocaleString('es-AR')}
                </p>
            </div>
        </Layout>
    );
}
