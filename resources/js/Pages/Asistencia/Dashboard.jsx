import { Link, usePage } from '@inertiajs/react';
import Layout from '../../Components/Layout';

const ESTADOS = {
    presente:          { bg: '#dcfce7', border: '#16a34a', color: '#166534', icon: '✓', label: 'Presentes' },
    ausente:           { bg: '#fee2e2', border: '#dc2626', color: '#991b1b', icon: '✗', label: 'Ausentes' },
    licencia_con_goce: { bg: '#dbeafe', border: '#2563eb', color: '#1e40af', icon: '📄', label: 'Lic. c/goce' },
    licencia_sin_goce: { bg: '#ede9fe', border: '#7c3aed', color: '#5b21b6', icon: '📄', label: 'Lic. s/goce' },
    articulo_medico:   { bg: '#fef3c7', border: '#d97706', color: '#92400e', icon: '🏥', label: 'Art. Medico' },
    franco:            { bg: '#e0e7ff', border: '#4f46e5', color: '#3730a3', icon: '🏖', label: 'Franco' },
    paro:              { bg: '#fecaca', border: '#dc2626', color: '#7f1d1d', icon: '⛔', label: 'Paro' },
};

export default function Dashboard() {
    const { asistenciaHoy, totalPersonalActivo, totalRegistradoHoy, faltanRegistrar, hoy } = usePage().props;

    return (
        <Layout titulo="Dashboard de Asistencia">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
                <h2 style={{ margin: 0, fontSize: '1.25rem', fontWeight: '700', color: '#1f2937' }}>
                    Asistencia del {new Date(hoy).toLocaleDateString('es-AR', { weekday: 'long', day: 'numeric', month: 'long' })}
                </h2>
                <div style={{ display: 'flex', gap: '0.75rem' }}>
                    <Link href="/asistencia/feriados" style={{ backgroundColor: '#f3f4f6', color: '#374151', padding: '0.5rem 1rem', borderRadius: '0.5rem', textDecoration: 'none', fontWeight: '600', fontSize: '0.875rem' }}>📅 Eventos</Link>
                    <Link href="/asistencia" style={{ backgroundColor: '#f3f4f6', color: '#374151', padding: '0.5rem 1rem', borderRadius: '0.5rem', textDecoration: 'none', fontWeight: '600', fontSize: '0.875rem' }}>Historial</Link>
                    <a href={`/asistencia/exportar/excel?fecha=${hoy}`} style={{ backgroundColor: '#16a34a', color: 'white', padding: '0.5rem 1rem', borderRadius: '0.5rem', textDecoration: 'none', fontWeight: '600', fontSize: '0.875rem' }}>⬇ Excel</a>
                    <a href={`/asistencia/exportar/pdf?fecha=${hoy}`} style={{ backgroundColor: '#dc2626', color: 'white', padding: '0.5rem 1rem', borderRadius: '0.5rem', textDecoration: 'none', fontWeight: '600', fontSize: '0.875rem' }}>⬇ PDF</a>
                    <Link href="/asistencia/crear" style={{ backgroundColor: '#2563eb', color: 'white', padding: '0.5rem 1.25rem', borderRadius: '0.5rem', textDecoration: 'none', fontWeight: '600', fontSize: '0.875rem' }}>+ Registrar hoy</Link>
                </div>
            </div>

            {/* KPIs */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))', gap: '1rem', marginBottom: '1.5rem' }}>
                {[
                    { label: 'Personal activo', valor: totalPersonalActivo, color: '#3b82f6' },
                    { label: 'Registrado hoy', valor: totalRegistradoHoy, color: '#16a34a' },
                    { label: 'Sin registrar', valor: faltanRegistrar, color: faltanRegistrar > 0 ? '#dc2626' : '#6b7280' },
                ].map(k => (
                    <div key={k.label} style={{ backgroundColor: 'white', borderRadius: '0.5rem', padding: '1.25rem', boxShadow: '0 1px 4px rgba(0,0,0,0.06)', borderLeft: `4px solid ${k.color}` }}>
                        <p style={{ margin: '0 0 0.25rem', fontSize: '0.7rem', color: '#9ca3af', textTransform: 'uppercase', fontWeight: '700' }}>{k.label}</p>
                        <p style={{ margin: 0, fontSize: '2rem', fontWeight: '800', color: k.color }}>{k.valor}</p>
                    </div>
                ))}
            </div>

            {/* Cards por estado */}
            {Object.keys(asistenciaHoy).length === 0 ? (
                <div style={{ backgroundColor: 'white', borderRadius: '0.75rem', padding: '3rem', textAlign: 'center', color: '#9ca3af', boxShadow: '0 1px 4px rgba(0,0,0,0.06)' }}>
                    <p style={{ fontSize: '2.5rem', margin: '0 0 0.5rem' }}>📋</p>
                    <p style={{ margin: '0 0 1rem' }}>No hay registros de asistencia para hoy.</p>
                    <Link href="/asistencia/crear" style={{ backgroundColor: '#2563eb', color: 'white', padding: '0.5rem 1.25rem', borderRadius: '0.5rem', textDecoration: 'none', fontWeight: '600' }}>Registrar ahora</Link>
                </div>
            ) : (
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '1rem' }}>
                    {Object.entries(asistenciaHoy).map(([estado, registros]) => {
                        const e = ESTADOS[estado] || { bg: '#f3f4f6', border: '#e5e7eb', color: '#374151', icon: '?', label: estado };
                        return (
                            <div key={estado} style={{ backgroundColor: e.bg, borderRadius: '0.75rem', border: `2px solid ${e.border}`, overflow: 'hidden' }}>
                                <div style={{ padding: '1rem 1.25rem', borderBottom: `1px solid ${e.border}40`, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                    <span style={{ color: e.color, fontWeight: '700', fontSize: '0.9375rem' }}>{e.icon} {e.label}</span>
                                    <span style={{ backgroundColor: e.border, color: 'white', borderRadius: '9999px', minWidth: '24px', height: '24px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.8rem', fontWeight: '700', padding: '0 6px' }}>{registros.length}</span>
                                </div>
                                <div style={{ maxHeight: '240px', overflowY: 'auto' }}>
                                    {registros.map(a => (
                                        <div key={a.id} style={{ padding: '0.625rem 1.25rem', borderBottom: `1px solid ${e.border}20` }}>
                                            <p style={{ margin: '0 0 0.125rem', fontWeight: '600', color: e.color, fontSize: '0.875rem' }}>{a.personal.apellido}, {a.personal.nombre}</p>
                                            <p style={{ margin: 0, fontSize: '0.7rem', color: e.color, opacity: 0.75 }}><code>{a.personal.legajo}</code></p>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}
        </Layout>
    );
}
