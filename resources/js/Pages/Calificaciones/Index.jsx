import { useState } from 'react';
import { Link, usePage, router } from '@inertiajs/react';

const ESCALA_COLOR = {
    numerica:   { bg: '#eff6ff', color: '#1d4ed8', label: 'NUM' },
    conceptual: { bg: '#f0fdf4', color: '#16a34a', label: 'CONC' },
};

export default function CalificacionesIndex() {
    const { calificaciones, periodos } = usePage().props;
    const [filtroPeriodo, setFiltroPeriodo] = useState('');
    const flash = usePage().props.flash || {};

    const items = calificaciones?.data ?? [];

    const filtrados = filtroPeriodo
        ? items.filter(c => c.periodo === filtroPeriodo)
        : items;

    const handleDelete = (id) => {
        if (confirm('¿Eliminar esta calificación? Esta acción quedará registrada en auditoría.')) {
            router.delete(`/calificaciones/${id}`);
        }
    };

    const colorNota = (valor) => {
        if (valor === null || valor === undefined) return '#94a3b8';
        const n = parseFloat(valor);
        if (n >= 9)  return '#16a34a';
        if (n >= 7)  return '#3b82f6';
        if (n >= 4)  return '#f59e0b';
        return '#dc2626';
    };

    return (
        <div style={{ minHeight: '100vh', background: '#f8fafc', fontFamily: "'Segoe UI', sans-serif" }}>
            {/* Header */}
            <header style={{
                background: 'linear-gradient(135deg, #1e3a5f 0%, #2563eb 100%)',
                color: 'white',
                padding: '1.5rem 2rem',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
            }}>
                <div>
                    <h1 style={{ fontSize: '1.5rem', fontWeight: 700, margin: 0 }}>🎓 Gestión Escolar</h1>
                    <p style={{ margin: '0.25rem 0 0', fontSize: '0.875rem', opacity: 0.85 }}>
                        Calificaciones
                    </p>
                </div>
                <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
                    <Link href="/dashboard" style={{ color: 'rgba(255,255,255,0.75)', fontSize: '0.875rem', textDecoration: 'none' }}>
                        Dashboard
                    </Link>
                    <Link
                        href="/calificaciones/create"
                        style={{
                            background: 'white', color: '#1e3a5f',
                            padding: '0.5rem 1.25rem', borderRadius: '0.5rem',
                            fontWeight: 600, textDecoration: 'none', fontSize: '0.875rem',
                        }}
                    >
                        + Registrar
                    </Link>
                    <button
                        onClick={() => router.post('/logout')}
                        style={{ background: '#ef4444', color: 'white', padding: '0.5rem 1rem', borderRadius: '0.375rem', border: 'none', cursor: 'pointer', fontSize: '0.875rem' }}
                    >
                        Salir
                    </button>
                </div>
            </header>

            <main style={{ maxWidth: '1200px', margin: '0 auto', padding: '2rem 1.5rem' }}>
                {flash.success && (
                    <div style={{ background: '#dcfce7', color: '#166534', padding: '0.75rem 1rem', borderRadius: '0.5rem', marginBottom: '1.5rem', fontSize: '0.875rem' }}>
                        ✅ {flash.success}
                    </div>
                )}

                {/* Filtro por período */}
                <div style={{ display: 'flex', gap: '0.75rem', marginBottom: '1.5rem', alignItems: 'center', flexWrap: 'wrap' }}>
                    <span style={{ fontSize: '0.875rem', color: '#64748b', fontWeight: 500 }}>Filtrar por período:</span>
                    <button
                        onClick={() => setFiltroPeriodo('')}
                        style={chipStyle(filtroPeriodo === '')}
                    >
                        Todos
                    </button>
                    {periodos && Object.entries(periodos).map(([key, label]) => (
                        <button
                            key={key}
                            onClick={() => setFiltroPeriodo(key)}
                            style={chipStyle(filtroPeriodo === key)}
                        >
                            {label}
                        </button>
                    ))}
                </div>

                {/* Tabla */}
                <div style={{ background: 'white', borderRadius: '1rem', boxShadow: '0 2px 8px rgba(0,0,0,0.06)', overflow: 'hidden' }}>
                    <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                        <thead>
                            <tr style={{ background: '#f1f5f9', borderBottom: '2px solid #e2e8f0' }}>
                                {['Alumno', 'Materia', 'Sección', 'Período', 'Escala', 'Calificación', 'Acciones'].map(h => (
                                    <th key={h} style={{
                                        padding: '0.75rem 1rem', textAlign: 'left',
                                        fontSize: '0.75rem', fontWeight: 700,
                                        color: '#475569', textTransform: 'uppercase', letterSpacing: '0.05em',
                                    }}>{h}</th>
                                ))}
                            </tr>
                        </thead>
                        <tbody>
                            {filtrados.length === 0 ? (
                                <tr>
                                    <td colSpan={7} style={{ textAlign: 'center', padding: '3rem', color: '#94a3b8' }}>
                                        No hay calificaciones registradas.
                                    </td>
                                </tr>
                            ) : (
                                filtrados.map((cal, i) => (
                                    <tr key={cal.id} style={{ borderBottom: '1px solid #f1f5f9', background: i % 2 === 0 ? 'white' : '#fafafa' }}>
                                        <td style={td}>
                                            <div style={{ fontWeight: 600, color: '#1e293b', fontSize: '0.875rem' }}>
                                                {cal.alumno?.apellido}, {cal.alumno?.nombre}
                                            </div>
                                            <div style={{ fontSize: '0.75rem', color: '#94a3b8' }}>{cal.alumno?.legajo}</div>
                                        </td>
                                        <td style={td}>
                                            <span style={{ fontSize: '0.875rem', color: '#374151' }}>
                                                {cal.materia?.nombre ?? '—'}
                                            </span>
                                        </td>
                                        <td style={td}>
                                            <span style={{ fontSize: '0.8125rem', color: '#64748b' }}>
                                                {cal.seccion
                                                    ? `${cal.seccion.grado}° ${cal.seccion.division}`
                                                    : '—'}
                                            </span>
                                        </td>
                                        <td style={td}>
                                            <span style={{
                                                background: '#eff6ff', color: '#1d4ed8',
                                                padding: '0.2rem 0.625rem', borderRadius: '9999px',
                                                fontSize: '0.75rem', fontWeight: 600,
                                            }}>
                                                {periodos?.[cal.periodo] ?? cal.periodo}
                                            </span>
                                        </td>
                                        <td style={td}>
                                            {(() => {
                                                const e = ESCALA_COLOR[cal.escala] ?? ESCALA_COLOR.numerica;
                                                return (
                                                    <span style={{
                                                        background: e.bg, color: e.color,
                                                        padding: '0.2rem 0.5rem', borderRadius: '4px',
                                                        fontSize: '0.7rem', fontWeight: 700,
                                                    }}>{e.label}</span>
                                                );
                                            })()}
                                        </td>
                                        <td style={td}>
                                            {cal.escala === 'conceptual' ? (
                                                <span style={{ fontSize: '1.125rem', fontWeight: 700, color: '#1d4ed8' }}>
                                                    {cal.calificacion_conceptual ?? '—'}
                                                </span>
                                            ) : (
                                                <span style={{ fontSize: '1.125rem', fontWeight: 700, color: colorNota(cal.calificacion) }}>
                                                    {cal.calificacion != null ? parseFloat(cal.calificacion).toFixed(2) : '—'}
                                                </span>
                                            )}
                                        </td>
                                        <td style={td}>
                                            <div style={{ display: 'flex', gap: '0.5rem' }}>
                                                <Link
                                                    href={`/calificaciones/${cal.id}/edit`}
                                                    style={{ color: '#2563eb', fontSize: '0.8rem', textDecoration: 'none', fontWeight: 500 }}
                                                >
                                                    Editar
                                                </Link>
                                                <button
                                                    onClick={() => handleDelete(cal.id)}
                                                    style={{ color: '#dc2626', background: 'none', border: 'none', cursor: 'pointer', fontSize: '0.8rem', fontWeight: 500, padding: 0 }}
                                                >
                                                    Eliminar
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>

                {/* Paginación */}
                {calificaciones?.links && (
                    <div style={{ display: 'flex', gap: '0.5rem', marginTop: '1.5rem', justifyContent: 'center', flexWrap: 'wrap' }}>
                        {calificaciones.links.map((link, i) => (
                            <button
                                key={i}
                                disabled={!link.url}
                                onClick={() => link.url && router.visit(link.url)}
                                dangerouslySetInnerHTML={{ __html: link.label }}
                                style={{
                                    padding: '0.375rem 0.75rem',
                                    borderRadius: '0.375rem',
                                    border: '1px solid #e2e8f0',
                                    background: link.active ? '#2563eb' : 'white',
                                    color: link.active ? 'white' : '#64748b',
                                    cursor: link.url ? 'pointer' : 'not-allowed',
                                    fontSize: '0.8125rem',
                                    opacity: link.url ? 1 : 0.4,
                                }}
                            />
                        ))}
                    </div>
                )}
            </main>
        </div>
    );
}

const td = { padding: '0.875rem 1rem', verticalAlign: 'middle' };

const chipStyle = (active) => ({
    padding: '0.3125rem 0.875rem',
    borderRadius: '9999px',
    border: active ? '2px solid #2563eb' : '1px solid #e2e8f0',
    background: active ? '#eff6ff' : 'white',
    color: active ? '#1d4ed8' : '#64748b',
    cursor: 'pointer',
    fontSize: '0.8125rem',
    fontWeight: active ? 600 : 400,
    transition: 'all 0.15s',
});
