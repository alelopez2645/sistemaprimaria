import { Link, router, usePage } from '@inertiajs/react';
import { useState } from 'react';

const ESTADOS = [
    { value: 'presente',              label: 'Presente',    color: '#16a34a', bg: '#dcfce7' },
    { value: 'ausente_injustificado', label: 'Aus. Injust.', color: '#dc2626', bg: '#fee2e2' },
    { value: 'ausente_justificado',   label: 'Aus. Justif.', color: '#92400e', bg: '#fef3c7' },
    { value: 'tardanza',              label: 'Tardanza',    color: '#1d4ed8', bg: '#dbeafe' },
];

export default function Create() {
    const { secciones, alumnos, seccion_id, fecha, errors } = usePage().props;

    const [seccionSelec, setSeccionSelec] = useState(seccion_id || '');
    const [fechaSelec,   setFechaSelec]   = useState(fecha || new Date().toISOString().split('T')[0]);
    const [estados, setEstados]           = useState(() => {
        const init = {};
        alumnos.forEach(a => { init[a.id] = a.estado || 'presente'; });
        return init;
    });
    const [enviando, setEnviando] = useState(false);

    const handleSeccionChange = (val) => {
        setSeccionSelec(val);
        router.get('/asistencia-alumnos/cargar', { seccion_id: val, fecha: fechaSelec }, { preserveState: false });
    };

    const handleFechaChange = (val) => {
        setFechaSelec(val);
        if (seccionSelec) {
            router.get('/asistencia-alumnos/cargar', { seccion_id: seccionSelec, fecha: val }, { preserveState: false });
        }
    };

    const handleEstado = (alumnoId, estado) => {
        setEstados(prev => ({ ...prev, [alumnoId]: estado }));
    };

    const marcarTodos = (estado) => {
        const nuevo = {};
        alumnos.forEach(a => { nuevo[a.id] = estado; });
        setEstados(nuevo);
    };

    const handleSubmit = () => {
        if (!seccionSelec) return alert('Seleccioná una sección.');
        setEnviando(true);
        const asistencias = alumnos.map(a => ({ alumno_id: a.id, estado: estados[a.id] || 'presente' }));
        router.post('/asistencia-alumnos', {
            seccion_id: seccionSelec,
            fecha: fechaSelec,
            asistencias,
        }, { onFinish: () => setEnviando(false) });
    };

    const selectStyle = { padding: '0.5rem', border: '1px solid #d1d5db', borderRadius: '0.375rem', fontSize: '0.875rem' };

    return (
        <div style={{ minHeight: '100vh', backgroundColor: '#f9fafb' }}>
            <header style={{ backgroundColor: '#1f2937', color: 'white', padding: '1.5rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                    <h1 style={{ fontSize: '1.5rem', fontWeight: 'bold', margin: 0 }}>🎓 Gestión Escolar</h1>
                    <p style={{ margin: '0.5rem 0 0 0', fontSize: '0.875rem', opacity: 0.9 }}>Cargar Asistencia de Alumnos</p>
                </div>
                <button onClick={() => router.post('/logout')} style={{ backgroundColor: '#ef4444', color: 'white', padding: '0.5rem 1rem', borderRadius: '0.375rem', border: 'none', cursor: 'pointer' }}>Cerrar sesión</button>
            </header>

            <main style={{ maxWidth: '900px', margin: '0 auto', padding: '2rem' }}>
                <Link href="/asistencia-alumnos/dashboard" style={{ color: '#2563eb', textDecoration: 'none', display: 'inline-block', marginBottom: '1.5rem' }}>← Volver al Dashboard</Link>

                {/* Selector sección/fecha */}
                <div style={{ backgroundColor: 'white', padding: '1.5rem', borderRadius: '0.5rem', boxShadow: '0 1px 3px rgba(0,0,0,0.1)', marginBottom: '1.5rem', display: 'flex', gap: '1rem', flexWrap: 'wrap', alignItems: 'flex-end' }}>
                    <div style={{ flex: 1, minWidth: '200px' }}>
                        <label style={{ display: 'block', marginBottom: '0.375rem', fontWeight: '500', color: '#374151', fontSize: '0.875rem' }}>Sección *</label>
                        <select value={seccionSelec} onChange={e => handleSeccionChange(e.target.value)} style={{ ...selectStyle, width: '100%' }}>
                            <option value="">— Seleccionar sección —</option>
                            {secciones.map(s => (
                                <option key={s.id} value={s.id}>{s.grado}° {s.division} — Turno {s.turno} ({s.ciclo_lectivo?.anio})</option>
                            ))}
                        </select>
                    </div>
                    <div>
                        <label style={{ display: 'block', marginBottom: '0.375rem', fontWeight: '500', color: '#374151', fontSize: '0.875rem' }}>Fecha *</label>
                        <input type="date" value={fechaSelec} max={new Date().toISOString().split('T')[0]}
                            onChange={e => handleFechaChange(e.target.value)} style={selectStyle} />
                    </div>
                </div>

                {/* Tabla de alumnos */}
                {alumnos.length > 0 ? (
                    <div style={{ backgroundColor: 'white', borderRadius: '0.5rem', boxShadow: '0 1px 3px rgba(0,0,0,0.1)', overflow: 'hidden' }}>
                        <div style={{ padding: '1rem 1.5rem', borderBottom: '1px solid #e5e7eb', display: 'flex', gap: '0.75rem', flexWrap: 'wrap', alignItems: 'center' }}>
                            <span style={{ fontWeight: '600', color: '#374151', marginRight: '0.5rem' }}>Marcar todos:</span>
                            {ESTADOS.map(est => (
                                <button key={est.value} onClick={() => marcarTodos(est.value)}
                                    style={{ backgroundColor: est.bg, color: est.color, border: `1px solid ${est.color}40`, padding: '0.25rem 0.75rem', borderRadius: '0.25rem', cursor: 'pointer', fontSize: '0.75rem', fontWeight: '600' }}>
                                    {est.label}
                                </button>
                            ))}
                        </div>

                        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                            <thead>
                                <tr style={{ backgroundColor: '#f3f4f6' }}>
                                    <th style={{ padding: '0.875rem 1rem', textAlign: 'left', fontWeight: '600', color: '#374151', fontSize: '0.875rem' }}>Alumno</th>
                                    {ESTADOS.map(est => (
                                        <th key={est.value} style={{ padding: '0.875rem 0.5rem', textAlign: 'center', fontWeight: '600', color: est.color, fontSize: '0.75rem' }}>{est.label}</th>
                                    ))}
                                </tr>
                            </thead>
                            <tbody>
                                {alumnos.map((alumno, idx) => (
                                    <tr key={alumno.id} style={{ borderTop: '1px solid #e5e7eb', backgroundColor: idx % 2 === 0 ? 'white' : '#fafafa' }}>
                                        <td style={{ padding: '0.875rem 1rem', fontWeight: '500', color: '#111827' }}>
                                            {alumno.apellido}, {alumno.nombre}
                                            <span style={{ marginLeft: '0.5rem', fontSize: '0.7rem', color: '#9ca3af' }}>{alumno.legajo}</span>
                                        </td>
                                        {ESTADOS.map(est => (
                                            <td key={est.value} style={{ padding: '0.875rem 0.5rem', textAlign: 'center' }}>
                                                <input type="radio"
                                                    name={`estado_${alumno.id}`}
                                                    value={est.value}
                                                    checked={estados[alumno.id] === est.value}
                                                    onChange={() => handleEstado(alumno.id, est.value)}
                                                    style={{ width: '18px', height: '18px', accentColor: est.color, cursor: 'pointer' }}
                                                />
                                            </td>
                                        ))}
                                    </tr>
                                ))}
                            </tbody>
                        </table>

                        <div style={{ padding: '1.25rem 1.5rem', borderTop: '1px solid #e5e7eb', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <span style={{ color: '#6b7280', fontSize: '0.875rem' }}>{alumnos.length} alumnos</span>
                            <button onClick={handleSubmit} disabled={enviando}
                                style={{ backgroundColor: enviando ? '#93c5fd' : '#16a34a', color: 'white', padding: '0.75rem 2rem', borderRadius: '0.375rem', border: 'none', cursor: enviando ? 'not-allowed' : 'pointer', fontWeight: '600', fontSize: '0.9375rem' }}>
                                {enviando ? 'Guardando...' : '✓ Confirmar Asistencia'}
                            </button>
                        </div>
                    </div>
                ) : seccionSelec ? (
                    <div style={{ backgroundColor: 'white', padding: '3rem', borderRadius: '0.5rem', textAlign: 'center', color: '#6b7280' }}>
                        No hay alumnos inscritos activos en esta sección.
                    </div>
                ) : (
                    <div style={{ backgroundColor: 'white', padding: '3rem', borderRadius: '0.5rem', textAlign: 'center', color: '#6b7280' }}>
                        Seleccioná una sección para ver los alumnos.
                    </div>
                )}
            </main>
        </div>
    );
}