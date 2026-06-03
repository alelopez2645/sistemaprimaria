import { Link, router, usePage } from '@inertiajs/react';

export default function Index() {
    const { inscripciones, secciones, filtros } = usePage().props;
    const flash = usePage().props.flash || {};

    const estadoColores = {
        activa:     { bg: '#dcfce7', color: '#166534' },
        trasladada: { bg: '#dbeafe', color: '#1e40af' },
        retirada:   { bg: '#fee2e2', color: '#991b1b' },
    };

    const handleFiltro = (campo, valor) => {
        router.get('/inscripciones', { ...filtros, [campo]: valor || undefined });
    };

    return (
        <div style={{ minHeight: '100vh', backgroundColor: '#f9fafb' }}>
            <header style={{ backgroundColor: '#1f2937', color: 'white', padding: '1.5rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                    <h1 style={{ fontSize: '1.5rem', fontWeight: 'bold', margin: 0 }}>🎓 Gestión Escolar</h1>
                    <p style={{ margin: '0.5rem 0 0 0', fontSize: '0.875rem', opacity: 0.9 }}>Inscripciones</p>
                </div>
                <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
                    <Link href="/dashboard" style={{ color: '#9ca3af', textDecoration: 'none', fontSize: '0.875rem' }}>Inicio</Link>
                    <button onClick={() => router.post('/logout')} style={{ backgroundColor: '#ef4444', color: 'white', padding: '0.5rem 1rem', borderRadius: '0.375rem', border: 'none', cursor: 'pointer' }}>Cerrar sesión</button>
                </div>
            </header>

            <main style={{ maxWidth: '1100px', margin: '0 auto', padding: '2rem' }}>
                {flash.success && <div style={{ backgroundColor: '#dcfce7', color: '#166534', padding: '1rem', borderRadius: '0.375rem', marginBottom: '1rem' }}>✅ {flash.success}</div>}

                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
                    <h2 style={{ margin: 0, fontSize: '1.5rem', fontWeight: 'bold', color: '#1f2937' }}>Inscripciones de Alumnos</h2>
                    <Link href="/inscripciones/create" style={{ backgroundColor: '#2563eb', color: 'white', padding: '0.625rem 1.25rem', borderRadius: '0.375rem', textDecoration: 'none', fontWeight: '500' }}>
                        ➕ Nueva Inscripción
                    </Link>
                </div>

                {/* Filtros */}
                <div style={{ backgroundColor: 'white', padding: '1.25rem', borderRadius: '0.5rem', boxShadow: '0 1px 3px rgba(0,0,0,0.1)', marginBottom: '1.5rem', display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
                    <select value={filtros.seccion_id || ''} onChange={e => handleFiltro('seccion_id', e.target.value)}
                        style={{ padding: '0.5rem', border: '1px solid #d1d5db', borderRadius: '0.375rem', fontSize: '0.875rem' }}>
                        <option value="">Todas las secciones</option>
                        {secciones.map(s => <option key={s.id} value={s.id}>{s.grado}° {s.division} ({s.ciclo_lectivo?.anio})</option>)}
                    </select>
                    <select value={filtros.estado || ''} onChange={e => handleFiltro('estado', e.target.value)}
                        style={{ padding: '0.5rem', border: '1px solid #d1d5db', borderRadius: '0.375rem', fontSize: '0.875rem' }}>
                        <option value="">Todos los estados</option>
                        <option value="activa">Activa</option>
                        <option value="trasladada">Trasladada</option>
                        <option value="retirada">Retirada</option>
                    </select>
                </div>

                {/* Tabla */}
                <div style={{ backgroundColor: 'white', borderRadius: '0.5rem', boxShadow: '0 1px 3px rgba(0,0,0,0.1)', overflow: 'hidden' }}>
                    <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                        <thead>
                            <tr style={{ backgroundColor: '#f3f4f6' }}>
                                {['Alumno', 'Legajo', 'Sección', 'Ciclo', 'Fecha', 'Estado', 'Acciones'].map(h => (
                                    <th key={h} style={{ padding: '0.875rem 1rem', textAlign: 'left', fontWeight: '600', color: '#374151', fontSize: '0.875rem' }}>{h}</th>
                                ))}
                            </tr>
                        </thead>
                        <tbody>
                            {inscripciones.data.map(insc => {
                                const col = estadoColores[insc.estado] || {};
                                return (
                                    <tr key={insc.id} style={{ borderTop: '1px solid #e5e7eb' }}
                                        onMouseEnter={e => e.currentTarget.style.backgroundColor = '#f9fafb'}
                                        onMouseLeave={e => e.currentTarget.style.backgroundColor = 'transparent'}>
                                        <td style={{ padding: '0.875rem 1rem', fontWeight: '500', color: '#111827' }}>{insc.alumno?.apellido}, {insc.alumno?.nombre}</td>
                                        <td style={{ padding: '0.875rem 1rem', fontSize: '0.8rem', color: '#6b7280', fontFamily: 'monospace' }}>{insc.alumno?.legajo}</td>
                                        <td style={{ padding: '0.875rem 1rem', color: '#374151' }}>{insc.seccion?.grado}° {insc.seccion?.division} — {insc.seccion?.turno}</td>
                                        <td style={{ padding: '0.875rem 1rem', color: '#374151', fontSize: '0.875rem' }}>{insc.seccion?.ciclo_lectivo?.anio}</td>
                                        <td style={{ padding: '0.875rem 1rem', color: '#374151', fontSize: '0.875rem' }}>{new Date(insc.fecha_inscripcion).toLocaleDateString('es-AR')}</td>
                                        <td style={{ padding: '0.875rem 1rem' }}>
                                            <span style={{ backgroundColor: col.bg, color: col.color, padding: '0.2rem 0.6rem', borderRadius: '0.25rem', fontSize: '0.75rem', fontWeight: '600' }}>
                                                {insc.estado.charAt(0).toUpperCase() + insc.estado.slice(1)}
                                            </span>
                                        </td>
                                        <td style={{ padding: '0.875rem 1rem' }}>
                                            {insc.estado === 'activa' && (
                                                <button onClick={() => { if (confirm('¿Retirar esta inscripción?')) router.delete(`/inscripciones/${insc.id}`); }}
                                                    style={{ backgroundColor: '#fee2e2', color: '#dc2626', padding: '0.25rem 0.625rem', borderRadius: '0.25rem', border: 'none', cursor: 'pointer', fontSize: '0.75rem', fontWeight: '500' }}>
                                                    Retirar
                                                </button>
                                            )}
                                        </td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                    {inscripciones.data.length === 0 && (
                        <div style={{ padding: '3rem', textAlign: 'center', color: '#6b7280' }}>No hay inscripciones con los filtros aplicados.</div>
                    )}
                    <div style={{ padding: '1rem', borderTop: '1px solid #e5e7eb', color: '#6b7280', fontSize: '0.875rem', textAlign: 'right' }}>{inscripciones.total} inscripciones en total</div>
                </div>
            </main>
        </div>
    );
}