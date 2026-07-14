import { Link, router, usePage } from '@inertiajs/react';
import Layout from '@/Components/Layout';

const TIPO_CONFIG = {
    circular: { label: 'Circular', bg: '#dbeafe', text: '#1d4ed8', icon: '📋' },
    aviso:    { label: 'Aviso',    bg: '#fef9c3', text: '#a16207', icon: '📌' },
    urgente:  { label: 'Urgente',  bg: '#fee2e2', text: '#dc2626', icon: '🚨' },
};

const ALCANCE_LABEL = {
    institucional: '🏫 Toda la institución',
    grado:         '📚 Grado específico',
    seccion:       '🏛 Sección específica',
};

export default function Index() {
    const { comunicados, flash } = usePage().props;
    const items = comunicados?.data ?? [];

    const publicar = (id) => {
        if (confirm('¿Publicar este comunicado? Los tutores podrán verlo inmediatamente.')) {
            router.post(`/comunicados/${id}/publicar`);
        }
    };

    const eliminar = (id) => {
        if (confirm('¿Eliminar este borrador?')) {
            router.delete(`/comunicados/${id}`);
        }
    };

    return (
        <Layout titulo="Comunicados">
            <div style={{ maxWidth: '1100px', margin: '0 auto', padding: '1.5rem' }}>

                {/* Header */}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
                    <div>
                        <h1 style={{ fontSize: '1.5rem', fontWeight: '700', color: '#1f2937', margin: 0 }}>
                            📢 Comunicados
                        </h1>
                        <p style={{ color: '#6b7280', fontSize: '0.875rem', marginTop: '0.25rem' }}>
                            Circulares, avisos y comunicaciones para las familias
                        </p>
                    </div>
                    <Link
                        href="/comunicados/create"
                        style={{
                            backgroundColor: '#4f46e5', color: 'white',
                            padding: '0.625rem 1.25rem', borderRadius: '0.5rem',
                            textDecoration: 'none', fontWeight: '600', fontSize: '0.875rem',
                        }}
                    >
                        + Nuevo comunicado
                    </Link>
                </div>

                {/* Flash */}
                {flash?.success && (
                    <div style={{ backgroundColor: '#dcfce7', border: '1px solid #86efac', borderRadius: '0.5rem', padding: '0.875rem 1rem', marginBottom: '1rem', color: '#166534', fontSize: '0.875rem' }}>
                        ✓ {flash.success}
                    </div>
                )}
                {flash?.error && (
                    <div style={{ backgroundColor: '#fee2e2', border: '1px solid #fca5a5', borderRadius: '0.5rem', padding: '0.875rem 1rem', marginBottom: '1rem', color: '#991b1b', fontSize: '0.875rem' }}>
                        ✗ {flash.error}
                    </div>
                )}

                {/* Lista */}
                {items.length === 0 ? (
                    <div style={{ backgroundColor: 'white', borderRadius: '0.75rem', padding: '3rem', textAlign: 'center', color: '#6b7280', border: '1px solid #e5e7eb' }}>
                        <p style={{ fontSize: '2.5rem', margin: '0 0 0.75rem' }}>📭</p>
                        <p style={{ fontWeight: '500', fontSize: '1rem' }}>No hay comunicados todavía.</p>
                        <p style={{ fontSize: '0.875rem', marginTop: '0.25rem' }}>Creá el primero con el botón de arriba.</p>
                    </div>
                ) : (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.875rem' }}>
                        {items.map((c) => {
                            const tipo       = TIPO_CONFIG[c.tipo] ?? TIPO_CONFIG.circular;
                            const esBorrador = !c.publicado_at;

                            return (
                                <div key={c.id} style={{
                                    backgroundColor: 'white',
                                    borderRadius: '0.75rem',
                                    border: `1px solid ${esBorrador ? '#fde68a' : '#e5e7eb'}`,
                                    overflow: 'hidden',
                                    boxShadow: '0 1px 3px rgba(0,0,0,0.06)',
                                }}>
                                    {/* Franja superior de borrador */}
                                    {esBorrador && (
                                        <div style={{ backgroundColor: '#fef9c3', padding: '0.375rem 1rem', fontSize: '0.75rem', fontWeight: '600', color: '#92400e', borderBottom: '1px solid #fde68a' }}>
                                            ✏ BORRADOR — no visible para las familias
                                        </div>
                                    )}

                                    <div style={{ padding: '1rem 1.25rem', display: 'flex', gap: '1rem', alignItems: 'flex-start' }}>

                                        {/* Badge de tipo */}
                                        <div style={{ flexShrink: 0, marginTop: '0.125rem' }}>
                                            <span style={{
                                                display: 'inline-flex', alignItems: 'center', gap: '0.3rem',
                                                backgroundColor: tipo.bg, color: tipo.text,
                                                padding: '0.25rem 0.75rem', borderRadius: '9999px',
                                                fontSize: '0.75rem', fontWeight: '600',
                                            }}>
                                                {tipo.icon} {tipo.label}
                                            </span>
                                        </div>

                                        {/* Contenido */}
                                        <div style={{ flex: 1, minWidth: 0 }}>
                                            <h2 style={{ fontSize: '0.9375rem', fontWeight: '600', color: '#111827', margin: '0 0 0.25rem', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                                                {c.titulo}
                                            </h2>
                                            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem', fontSize: '0.8rem', color: '#6b7280', marginBottom: '0.5rem' }}>
                                                <span>👤 {c.autor?.apellido}, {c.autor?.nombre}</span>
                                                <span>{ALCANCE_LABEL[c.alcance] ?? c.alcance}
                                                    {c.alcance === 'grado' && ` — ${c.grado_alcance}°`}
                                                    {c.alcance === 'seccion' && c.seccion && ` — ${c.seccion.grado}° ${c.seccion.division}`}
                                                </span>
                                                {!esBorrador && (
                                                    <span>📅 {new Date(c.publicado_at).toLocaleDateString('es-AR', { day: '2-digit', month: 'short', year: 'numeric' })}</span>
                                                )}
                                            </div>
                                            {/* Confirmaciones */}
                                            {!esBorrador && c.requiere_confirmacion && (
                                                <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.375rem', backgroundColor: '#f0fdf4', border: '1px solid #86efac', borderRadius: '9999px', padding: '0.2rem 0.75rem', fontSize: '0.75rem', color: '#166534' }}>
                                                    ✓ {c.confirmaciones_count ?? 0} confirmaciones
                                                </div>
                                            )}
                                        </div>

                                        {/* Acciones */}
                                        <div style={{ flexShrink: 0, display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                                            {!esBorrador && (
                                                <Link
                                                    href={`/comunicados/${c.id}`}
                                                    style={{ fontSize: '0.8rem', color: '#4f46e5', textDecoration: 'none', padding: '0.375rem 0.75rem', border: '1px solid #c7d2fe', borderRadius: '0.375rem' }}
                                                >
                                                    Ver detalle
                                                </Link>
                                            )}
                                            {esBorrador && (
                                                <>
                                                    <button
                                                        onClick={() => publicar(c.id)}
                                                        style={{ fontSize: '0.8rem', backgroundColor: '#4f46e5', color: 'white', padding: '0.375rem 0.75rem', border: 'none', borderRadius: '0.375rem', cursor: 'pointer', fontWeight: '500' }}
                                                    >
                                                        Publicar
                                                    </button>
                                                    <button
                                                        onClick={() => eliminar(c.id)}
                                                        style={{ fontSize: '0.8rem', color: '#dc2626', padding: '0.375rem 0.75rem', border: '1px solid #fca5a5', borderRadius: '0.375rem', background: 'none', cursor: 'pointer' }}
                                                    >
                                                        Eliminar
                                                    </button>
                                                </>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}

                {/* Paginación */}
                {comunicados?.last_page > 1 && (
                    <div style={{ display: 'flex', justifyContent: 'center', gap: '0.5rem', marginTop: '1.5rem' }}>
                        {comunicados.links?.map((link, i) => (
                            <Link
                                key={i}
                                href={link.url ?? '#'}
                                style={{
                                    padding: '0.375rem 0.75rem', borderRadius: '0.375rem', fontSize: '0.875rem',
                                    textDecoration: 'none',
                                    backgroundColor: link.active ? '#4f46e5' : 'white',
                                    color: link.active ? 'white' : '#374151',
                                    border: '1px solid #e5e7eb',
                                    pointerEvents: link.url ? 'auto' : 'none',
                                    opacity: link.url ? 1 : 0.4,
                                }}
                                dangerouslySetInnerHTML={{ __html: link.label }}
                            />
                        ))}
                    </div>
                )}
            </div>
        </Layout>
    );
}
