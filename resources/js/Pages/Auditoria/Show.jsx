import { Link, router, usePage } from '@inertiajs/react';

export default function Show() {
    const { registro } = usePage().props;

    const Campo = ({ label, value }) => (
        <div>
            <dt style={{ fontSize: '0.7rem', fontWeight: '700', color: '#6b7280', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: '0.25rem' }}>{label}</dt>
            <dd style={{ color: '#111827', margin: 0 }}>{value || '—'}</dd>
        </div>
    );

    const JsonBlock = ({ data, label }) => {
        if (!data) return null;
        return (
            <div>
                <p style={{ fontWeight: '600', color: '#374151', marginBottom: '0.75rem', marginTop: 0 }}>{label}</p>
                <pre style={{ backgroundColor: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '0.375rem', padding: '1rem', overflow: 'auto', fontSize: '0.8rem', color: '#334155', margin: 0, lineHeight: 1.6 }}>
                    {JSON.stringify(data, null, 2)}
                </pre>
            </div>
        );
    };

    return (
        <div style={{ minHeight: '100vh', backgroundColor: '#f9fafb' }}>
            <header style={{ backgroundColor: '#1f2937', color: 'white', padding: '1.5rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                    <h1 style={{ fontSize: '1.5rem', fontWeight: 'bold', margin: 0 }}>🎓 Gestión Escolar</h1>
                    <p style={{ margin: '0.5rem 0 0 0', fontSize: '0.875rem', opacity: 0.9 }}>Detalle de Auditoría</p>
                </div>
                <button onClick={() => router.post('/logout')} style={{ backgroundColor: '#ef4444', color: 'white', padding: '0.5rem 1rem', borderRadius: '0.375rem', border: 'none', cursor: 'pointer' }}>
                    Cerrar sesión
                </button>
            </header>

            <main style={{ maxWidth: '900px', margin: '0 auto', padding: '2rem' }}>
                <Link href="/auditoria" style={{ color: '#2563eb', textDecoration: 'none', display: 'inline-block', marginBottom: '1.5rem' }}>← Volver a Auditoría</Link>

                <div style={{ backgroundColor: 'white', borderRadius: '0.5rem', boxShadow: '0 1px 3px rgba(0,0,0,0.1)', overflow: 'hidden' }}>
                    <div style={{ padding: '1.5rem 2rem', borderBottom: '1px solid #e5e7eb', backgroundColor: '#f8fafc' }}>
                        <h2 style={{ margin: 0, fontSize: '1.125rem', fontWeight: 'bold', color: '#1f2937' }}>
                            Registro #{registro.id} — {registro.modulo} / {registro.accion}
                        </h2>
                        <p style={{ margin: '0.25rem 0 0', fontSize: '0.875rem', color: '#6b7280' }}>
                            {new Date(registro.created_at).toLocaleString('es-AR')}
                        </p>
                    </div>

                    <dl style={{ padding: '2rem', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '1.5rem', borderBottom: '1px solid #e5e7eb' }}>
                        <Campo label="Usuario" value={registro.usuario?.name || 'Sistema'} />
                        <Campo label="Módulo" value={registro.modulo} />
                        <Campo label="Acción" value={registro.accion} />
                        <Campo label="ID Registro afectado" value={registro.registro_id ? `#${registro.registro_id}` : null} />
                        <Campo label="IP" value={registro.ip} />
                        <Campo label="Fecha y hora" value={new Date(registro.created_at).toLocaleString('es-AR')} />
                    </dl>

                    <div style={{ padding: '2rem', display: 'grid', gap: '1.5rem' }}>
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem' }}>
                            <JsonBlock label="📋 Datos anteriores" data={registro.datos_anteriores} />
                            <JsonBlock label="✏️ Datos nuevos" data={registro.datos_nuevos} />
                        </div>
                        {!registro.datos_anteriores && !registro.datos_nuevos && (
                            <p style={{ color: '#6b7280', textAlign: 'center', padding: '1rem' }}>No hay datos de cambio registrados para esta acción.</p>
                        )}
                    </div>
                </div>

                <div style={{ marginTop: '1rem', padding: '1rem', backgroundColor: '#fef3c7', borderRadius: '0.375rem', fontSize: '0.8rem', color: '#92400e' }}>
                    🔒 Los registros de auditoría son <strong>inmutables</strong> y no pueden ser modificados ni eliminados.
                </div>
            </main>
        </div>
    );
}
