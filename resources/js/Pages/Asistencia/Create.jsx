import { Link, router, usePage } from '@inertiajs/react';
import { useState } from 'react';
import Layout from '../../Components/Layout';

const ESTADOS = [
    { value: 'presente',           label: 'Presente',      color: '#166534', bg: '#dcfce7', border: '#16a34a' },
    { value: 'ausente',            label: 'Ausente',       color: '#991b1b', bg: '#fee2e2', border: '#dc2626' },
    { value: 'licencia_con_goce',  label: 'Lic. c/goce',   color: '#1e40af', bg: '#dbeafe', border: '#2563eb' },
    { value: 'licencia_sin_goce',  label: 'Lic. s/goce',   color: '#5b21b6', bg: '#ede9fe', border: '#7c3aed' },
    { value: 'articulo_medico',    label: 'Art. Medico',   color: '#92400e', bg: '#fef3c7', border: '#d97706' },
    { value: 'franco',             label: 'Franco',        color: '#3730a3', bg: '#e0e7ff', border: '#4f46e5' },
    { value: 'paro',               label: 'Paro',          color: '#7f1d1d', bg: '#fecaca', border: '#dc2626' },
];

export default function Create() {
    const { personal, fecha, asistenciasDelDia, esFinDeSemana, feriado, errors } = usePage().props;
    const diaBloqueado = esFinDeSemana || !!feriado;

    const [fechaSelec, setFechaSelec] = useState(fecha || new Date().toISOString().split('T')[0]);
    const [estados, setEstados] = useState(() => {
        const init = {};
        personal.forEach(p => { init[p.id] = asistenciasDelDia?.[p.id] || 'presente'; });
        return init;
    });
    const [observaciones, setObservaciones] = useState({});
    const [enviando, setEnviando] = useState(false);

    const handleFechaChange = (val) => {
        setFechaSelec(val);
        router.get('/asistencia/crear', { fecha: val }, { preserveState: false });
    };

    const handleEstado = (personalId, estado) => {
        setEstados(prev => ({ ...prev, [personalId]: estado }));
    };

    const handleObservacion = (personalId, texto) => {
        setObservaciones(prev => ({ ...prev, [personalId]: texto }));
    };

    const marcarTodos = (estado) => {
        const nuevo = {};
        personal.forEach(p => { nuevo[p.id] = estado; });
        setEstados(nuevo);
    };

    const handleSubmit = () => {
        setEnviando(true);
        const asistencias = personal.map(p => ({
            personal_id: p.id,
            estado: estados[p.id] || 'presente',
            observacion: observaciones[p.id] || null,
        }));
        router.post('/asistencia', { fecha: fechaSelec, asistencias }, { onFinish: () => setEnviando(false) });
    };

    const th = { padding: '0.75rem 0.5rem', textAlign: 'center', fontWeight: '700', fontSize: '0.7rem', textTransform: 'uppercase' };

    return (
        <Layout titulo="Registrar Asistencia" volver="/asistencia/dashboard">
            <div style={{ width: '100%' }}>
                <div style={{ backgroundColor: 'white', padding: '1.25rem 1.5rem', borderRadius: '0.75rem', boxShadow: '0 1px 4px rgba(0,0,0,0.08)', marginBottom: '1.25rem', display: 'flex', gap: '1rem', flexWrap: 'wrap', alignItems: 'flex-end', justifyContent: 'space-between' }}>
                    <div>
                        <label style={{ display: 'block', marginBottom: '0.375rem', fontWeight: '600', color: '#374151', fontSize: '0.8125rem' }}>Fecha *</label>
                        <input type="date" value={fechaSelec} max={new Date().toISOString().split('T')[0]}
                            onChange={e => handleFechaChange(e.target.value)}
                            style={{ padding: '0.5rem 0.75rem', border: '1.5px solid #d1d5db', borderRadius: '0.5rem', fontSize: '0.875rem' }} />
                    </div>
                    <span style={{ color: '#6b7280', fontSize: '0.875rem' }}>{personal.length} agentes activos</span>
                </div>

                {diaBloqueado && (
                    <div style={{ backgroundColor: '#fef3c7', border: '1px solid #fde68a', color: '#92400e', padding: '1rem 1.25rem', borderRadius: '0.75rem', marginBottom: '1.25rem', fontSize: '0.875rem', fontWeight: '500' }}>
                        {esFinDeSemana
                            ? '🚫 No se carga asistencia los fines de semana.'
                            : `🚫 Este día es no laborable: ${feriado?.descripcion} (${feriado?.tipo === 'asueto' ? 'Asueto' : feriado?.tipo === 'otro' ? 'Otro' : 'Evento'}). No se carga asistencia.`}
                    </div>
                )}

                {!diaBloqueado && personal.length > 0 ? (
                    <div style={{ backgroundColor: 'white', borderRadius: '0.75rem', boxShadow: '0 1px 4px rgba(0,0,0,0.08)', overflow: 'hidden' }}>
                        <div style={{ padding: '1rem 1.5rem', borderBottom: '1px solid #e5e7eb', display: 'flex', gap: '0.5rem', flexWrap: 'wrap', alignItems: 'center' }}>
                            <span style={{ fontWeight: '600', color: '#374151', marginRight: '0.5rem', fontSize: '0.875rem' }}>Marcar todos:</span>
                            {ESTADOS.map(est => (
                                <button key={est.value} onClick={() => marcarTodos(est.value)}
                                    style={{ backgroundColor: est.bg, color: est.color, border: `1px solid ${est.border}66`, padding: '0.25rem 0.625rem', borderRadius: '0.25rem', cursor: 'pointer', fontSize: '0.7rem', fontWeight: '600' }}>
                                    {est.label}
                                </button>
                            ))}
                        </div>

                        <div style={{ overflowX: 'auto' }}>
                            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                                <thead>
                                    <tr style={{ backgroundColor: '#f9fafb' }}>
                                        <th style={{ ...th, textAlign: 'left', padding: '0.75rem 1rem' }}>Agente</th>
                                        {ESTADOS.map(est => (
                                            <th key={est.value} style={{ ...th, color: est.color }}>{est.label}</th>
                                        ))}
                                        <th style={{ ...th, textAlign: 'left' }}>Observación</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {personal.map((p, idx) => (
                                        <tr key={p.id} style={{ borderTop: '1px solid #f3f4f6', backgroundColor: idx % 2 === 0 ? 'white' : '#fafafa' }}>
                                            <td style={{ padding: '0.75rem 1rem', whiteSpace: 'nowrap' }}>
                                                <p style={{ margin: 0, fontWeight: '500', color: '#111827', fontSize: '0.875rem' }}>{p.apellido}, {p.nombre}</p>
                                                <p style={{ margin: 0, fontSize: '0.7rem', color: '#9ca3af' }}>
                                                    <code>{p.legajo}</code> · {p.usuario?.role?.nombre}
                                                </p>
                                            </td>
                                            {ESTADOS.map(est => (
                                                <td key={est.value} style={{ padding: '0.75rem 0.25rem', textAlign: 'center' }}>
                                                    <input type="radio"
                                                        name={`estado_${p.id}`}
                                                        value={est.value}
                                                        checked={estados[p.id] === est.value}
                                                        onChange={() => handleEstado(p.id, est.value)}
                                                        style={{ width: '17px', height: '17px', accentColor: est.border, cursor: 'pointer' }}
                                                    />
                                                </td>
                                            ))}
                                            <td style={{ padding: '0.5rem 1rem', minWidth: '160px' }}>
                                                {estados[p.id] !== 'presente' && (
                                                    <input type="text" placeholder="Opcional..."
                                                        value={observaciones[p.id] || ''}
                                                        onChange={e => handleObservacion(p.id, e.target.value)}
                                                        style={{ width: '100%', padding: '0.35rem 0.5rem', border: '1px solid #e5e7eb', borderRadius: '0.375rem', fontSize: '0.8125rem', boxSizing: 'border-box' }} />
                                                )}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>

                        <div style={{ padding: '1.25rem 1.5rem', borderTop: '1px solid #e5e7eb', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <span style={{ color: '#6b7280', fontSize: '0.875rem' }}>{personal.length} agentes</span>
                            <button onClick={handleSubmit} disabled={enviando}
                                style={{ backgroundColor: enviando ? '#93c5fd' : '#16a34a', color: 'white', padding: '0.75rem 2rem', borderRadius: '0.5rem', border: 'none', cursor: enviando ? 'not-allowed' : 'pointer', fontWeight: '600', fontSize: '0.9375rem' }}>
                                {enviando ? 'Guardando...' : '✓ Confirmar Asistencia'}
                            </button>
                        </div>
                    </div>
                ) : (!diaBloqueado && (
                    <div style={{ backgroundColor: 'white', padding: '3rem', borderRadius: '0.75rem', textAlign: 'center', color: '#9ca3af', boxShadow: '0 1px 4px rgba(0,0,0,0.08)' }}>
                        No hay personal activo para registrar asistencia.
                    </div>
                ))}
            </div>
        </Layout>
    );
}
