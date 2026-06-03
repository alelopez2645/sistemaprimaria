import { useState } from 'react';
import { Link, router, usePage } from '@inertiajs/react';

export default function AsistenciaAlumnosIndex() {
    // El controller envía 'registros' (ver AsistenciaAlumnoController@index)
    const { registros: asistencias, secciones, fecha } = usePage().props;
    const flash = usePage().props.flash || {};

    const [filtroSeccion, setFiltroSeccion] = useState('');
    const [filtroEstado,  setFiltroEstado]  = useState('');

    const ESTADOS = {
        presente:              { label: 'Presente',           color: '#16a34a', bg: '#dcfce7' },
        ausente_justificado:   { label: 'Ausente Justif.',    color: '#d97706', bg: '#fef3c7' },
        ausente_injustificado: { label: 'Ausente Injustif.',  color: '#dc2626', bg: '#fee2e2' },
        tarde:                 { label: 'Llegada tarde',      color: '#7c3aed', bg: '#ede9fe' },
        media_falta:           { label: 'Media falta',        color: '#0891b2', bg: '#cffafe' },
    };

    const items = asistencias?.data ?? [];

    const filtrados = items.filter(a => {
        if (filtroSeccion && String(a.seccion_id) !== String(filtroSeccion)) return false;
        if (filtroEstado  && a.estado !== filtroEstado) return false;
        return true;
    });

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
                        Asistencia de Alumnos — Listado
                    </p>
                </div>
                <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
                    <Link href="/asistencia-alumnos/dashboard" style={{ color: 'rgba(255,255,255,0.8)', fontSize: '0.875rem', textDecoration: 'none' }}>
                        Dashboard
                    </Link>
                    <Link
                        href="/asistencia-alumnos/crear"
                        style={{
                            background: 'white', color: '#1e3a5f',
                            padding: '0.5rem 1.25rem', borderRadius: '0.5rem',
                            fontWeight: 600, textDecoration: 'none', fontSize: '0.875rem',
                        }}
                    >
                        + Cargar Asistencia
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

                {/* Filtros */}
                <div style={{
                    background: 'white', borderRadius: '0.75rem', padding: '1rem 1.5rem',
                    marginBottom: '1.5rem', display: 'flex', gap: '1rem', flexWrap: 'wrap',
                    alignItems: 'center', boxShadow: '0 1px 4px rgba(0,0,0,0.05)',
                }}>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem', flex: 1, minWidth: '180px' }}>
                        <label style={labelStyle}>Sección</label>
                        <select
                            value={filtroSeccion}
                            onChange={e => setFiltroSeccion(e.target.value)}
                            style={selectStyle}
                        >
                            <option value="">Todas las secciones</option>
                            {(secciones ?? []).map(s => (
                                <option key={s.id} value={s.id}>
                                    {s.grado}° {s.division} — {s.turno}
                                </option>
                            ))}
                        </select>
                    </div>

                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem', flex: 1, minWidth: '180px' }}>
                        <label style={labelStyle}>Estado</label>
                        <select
                            value={filtroEstado}
                            onChange={e => setFiltroEstado(e.target.value)}
                            style={selectStyle}
                        >
                            <option value="">Todos los estados</option>
                            {Object.entries(ESTADOS).map(([key, val]) => (
                                <option key={key} value={key}>{val.label}</option>
                            ))}
                        </select>
                    </div>

                    <button
                        onClick={() => { setFiltroSeccion(''); setFiltroEstado(''); }}
                        style={{
                            marginTop: '1.25rem',
                            padding: '0.5rem 1rem',
                            background: '#f1f5f9',
                            border: '1px solid #e2e8f0',
                            borderRadius: '0.375rem',
                            color: '#64748b',
                            cursor: 'pointer',
                            fontSize: '0.8125rem',
                        }}
                    >
                        Limpiar
                    </button>
                </div>

                {/* Tabla */}
                <div style={{ background: 'white', borderRadius: '1rem', boxShadow: '0 2px 8px rgba(0,0,0,0.06)', overflow: 'hidden' }}>
                    <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                        <thead>
                            <tr style={{ background: '#f1f5f9', borderBottom: '2px solid #e2e8f0' }}>
                                {['Alumno', 'Sección', 'Fecha', 'Estado', 'Observaciones', 'Reporte'].map(h => (
                                    <th key={h} style={thStyle}>{h}</th>
                                ))}
                            </tr>
                        </thead>
                        <tbody>
                            {filtrados.length === 0 ? (
                                <tr>
                                    <td colSpan={6} style={{ textAlign: 'center', padding: '3rem', color: '#94a3b8' }}>
                                        No hay registros de asistencia.
                                    </td>
                                </tr>
                            ) : (
                                filtrados.map((a, i) => {
                                    const est = ESTADOS[a.estado] ?? { label: a.estado, color: '#64748b', bg: '#f1f5f9' };
                                    return (
                                        <tr key={a.id} style={{ borderBottom: '1px solid #f1f5f9', background: i % 2 === 0 ? 'white' : '#fafafa' }}>
                                            <td style={tdStyle}>
                                                <div style={{ fontWeight: 600, color: '#1e293b', fontSize: '0.875rem' }}>
                                                    {a.alumno?.apellido}, {a.alumno?.nombre}
                                                </div>
                                                <div style={{ fontSize: '0.75rem', color: '#94a3b8' }}>{a.alumno?.legajo}</div>
                                            </td>
                                            <td style={tdStyle}>
                                                <span style={{ fontSize: '0.8125rem', color: '#374151' }}>
                                                    {a.seccion ? `${a.seccion.grado}° ${a.seccion.division}` : '—'}
                                                </span>
                                            </td>
                                            <td style={tdStyle}>
                                                <span style={{ fontSize: '0.875rem', color: '#374151' }}>
                                                    {a.fecha ? new Date(a.fecha).toLocaleDateString('es-AR') : '—'}
                                                </span>
                                            </td>
                                            <td style={tdStyle}>
                                                <span style={{
                                                    background: est.bg, color: est.color,
                                                    padding: '0.25rem 0.75rem', borderRadius: '9999px',
                                                    fontSize: '0.75rem', fontWeight: 600,
                                                }}>
                                                    {est.label}
                                                </span>
                                            </td>
                                            <td style={tdStyle}>
                                                <span style={{ fontSize: '0.8125rem', color: '#64748b' }}>
                                                    {a.observaciones || '—'}
                                                </span>
                                            </td>
                                            <td style={tdStyle}>
                                                <Link
                                                    href={`/asistencia-alumnos/reporte/${a.alumno_id}`}
                                                    style={{ color: '#2563eb', fontSize: '0.8125rem', textDecoration: 'none', fontWeight: 500 }}
                                                >
                                                    Ver reporte
                                                </Link>
                                            </td>
                                        </tr>
                                    );
                                })
                            )}
                        </tbody>
                    </table>
                </div>

                {/* Paginación */}
                {asistencias?.links && (
                    <div style={{ display: 'flex', gap: '0.5rem', marginTop: '1.5rem', justifyContent: 'center', flexWrap: 'wrap' }}>
                        {asistencias.links.map((link, i) => (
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

const labelStyle = { fontSize: '0.75rem', fontWeight: 600, color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.04em' };
const selectStyle = { padding: '0.5rem 0.75rem', border: '1px solid #d1d5db', borderRadius: '0.375rem', fontSize: '0.875rem', background: 'white', cursor: 'pointer' };
const thStyle = { padding: '0.75rem 1rem', textAlign: 'left', fontSize: '0.75rem', fontWeight: 700, color: '#475569', textTransform: 'uppercase', letterSpacing: '0.05em' };
const tdStyle = { padding: '0.875rem 1rem', verticalAlign: 'middle' };
