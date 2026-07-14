import { useState } from 'react';
import { Link, router, usePage } from '@inertiajs/react';
import Layout from '../../Components/Layout';

const TIPO_LABEL = { feriado: 'Evento', asueto: 'Asueto', otro: 'Otro' };
const TIPO_COLOR = {
    feriado: { bg: '#fee2e2', color: '#991b1b' },
    asueto:  { bg: '#fef3c7', color: '#92400e' },
    otro:    { bg: '#e0e7ff', color: '#3730a3' },
};

export default function Feriados() {
    const { feriados, anio, errors, auth } = usePage().props;
    const puedeGestionar = ['DIRECTOR', 'SECRETARIO'].includes(auth?.user?.role?.nombre);

    const [fecha, setFecha] = useState('');
    const [descripcion, setDescripcion] = useState('');
    const [tipo, setTipo] = useState('feriado');
    const [enviando, setEnviando] = useState(false);

    const s = {
        label: { display: 'block', fontSize: '0.8125rem', fontWeight: '600', color: '#374151', marginBottom: '0.375rem' },
        input: { width: '100%', padding: '0.5rem 0.75rem', border: '1.5px solid #d1d5db', borderRadius: '0.5rem', boxSizing: 'border-box', fontSize: '0.875rem' },
    };

    const cambiarAnio = (nuevoAnio) => {
        router.get('/asistencia/feriados', { anio: nuevoAnio }, { preserveState: true });
    };

    const agregar = (e) => {
        e.preventDefault();
        setEnviando(true);
        router.post('/asistencia/feriados', { fecha, descripcion, tipo }, {
            preserveScroll: true,
            onSuccess: () => { setFecha(''); setDescripcion(''); setTipo('feriado'); },
            onFinish: () => setEnviando(false),
        });
    };

    const eliminar = (f) => {
        if (!confirm(`Eliminar "${f.descripcion}" (${new Date(f.fecha).toLocaleDateString('es-AR')})?`)) return;
        router.delete(`/asistencia/feriados/${f.id}`, { preserveScroll: true });
    };

    return (
        <Layout titulo="Eventos" volver="/asistencia/dashboard">
            <div style={{ display: 'grid', gridTemplateColumns: puedeGestionar ? 'minmax(0,1fr) minmax(0,360px)' : '1fr', gap: '1.25rem', alignItems: 'start' }}>

                <div style={{ backgroundColor: 'white', borderRadius: '0.75rem', boxShadow: '0 1px 4px rgba(0,0,0,0.08)', overflow: 'hidden' }}>
                    <div style={{ padding: '1rem 1.25rem', borderBottom: '1px solid #e5e7eb', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <h2 style={{ margin: 0, fontSize: '1.125rem', fontWeight: '700', color: '#1f2937' }}>Eventos {anio}</h2>
                        <select value={anio} onChange={e => cambiarAnio(e.target.value)} style={{ padding: '0.4rem 0.6rem', border: '1.5px solid #d1d5db', borderRadius: '0.5rem', fontSize: '0.875rem' }}>
                            {[anio - 1, anio, anio + 1].map(a => <option key={a} value={a}>{a}</option>)}
                        </select>
                    </div>

                    {feriados.length > 0 ? (
                        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                            <tbody>
                                {feriados.map(f => (
                                    <tr key={f.id} style={{ borderBottom: '1px solid #f3f4f6' }}>
                                        <td style={{ padding: '0.75rem 1.25rem', fontWeight: '500', color: '#111827', fontSize: '0.875rem', whiteSpace: 'nowrap' }}>
                                            {new Date(f.fecha).toLocaleDateString('es-AR', { weekday: 'long', day: 'numeric', month: 'long' })}
                                        </td>
                                        <td style={{ padding: '0.75rem 1.25rem', color: '#374151', fontSize: '0.875rem' }}>{f.descripcion}</td>
                                        <td style={{ padding: '0.75rem 1.25rem' }}>
                                            <span style={{ backgroundColor: TIPO_COLOR[f.tipo]?.bg, color: TIPO_COLOR[f.tipo]?.color, padding: '0.2rem 0.625rem', borderRadius: '9999px', fontSize: '0.75rem', fontWeight: '600' }}>
                                                {TIPO_LABEL[f.tipo] || f.tipo}
                                            </span>
                                        </td>
                                        {puedeGestionar && (
                                            <td style={{ padding: '0.75rem 1.25rem', textAlign: 'right' }}>
                                                <button onClick={() => eliminar(f)} style={{ backgroundColor: '#fee2e2', color: '#dc2626', padding: '0.25rem 0.625rem', borderRadius: '0.25rem', border: 'none', cursor: 'pointer', fontSize: '0.75rem', fontWeight: '500' }}>Eliminar</button>
                                            </td>
                                        )}
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    ) : (
                        <div style={{ padding: '3rem', textAlign: 'center', color: '#9ca3af' }}>No hay eventos cargados para {anio}.</div>
                    )}
                </div>

                {puedeGestionar && (
                    <div style={{ backgroundColor: 'white', borderRadius: '0.75rem', padding: '1.5rem', boxShadow: '0 1px 4px rgba(0,0,0,0.08)', position: 'sticky', top: '1rem' }}>
                        <h3 style={{ margin: '0 0 1rem', fontSize: '1rem', fontWeight: '700', color: '#111827' }}>Agregar evento</h3>
                        <form onSubmit={agregar}>
                            <div style={{ marginBottom: '1rem' }}>
                                <label style={s.label}>Fecha *</label>
                                <input type="date" value={fecha} onChange={e => setFecha(e.target.value)} style={{ ...s.input, borderColor: errors?.fecha ? '#ef4444' : '#d1d5db' }} required />
                                {errors?.fecha && <p style={{ color: '#dc2626', fontSize: '0.75rem', marginTop: '0.25rem' }}>{errors.fecha}</p>}
                            </div>
                            <div style={{ marginBottom: '1rem' }}>
                                <label style={s.label}>Descripción *</label>
                                <input type="text" value={descripcion} onChange={e => setDescripcion(e.target.value)} placeholder="Ej: Día de la Bandera" style={s.input} required />
                            </div>
                            <div style={{ marginBottom: '1.25rem' }}>
                                <label style={s.label}>Tipo *</label>
                                <select value={tipo} onChange={e => setTipo(e.target.value)} style={s.input}>
                                    <option value="feriado">Evento</option>
                                    <option value="asueto">Asueto</option>
                                    <option value="otro">Otro</option>
                                </select>
                            </div>
                            <button type="submit" disabled={enviando} style={{ width: '100%', backgroundColor: enviando ? '#93c5fd' : '#2563eb', color: 'white', padding: '0.625rem', borderRadius: '0.5rem', border: 'none', cursor: enviando ? 'not-allowed' : 'pointer', fontWeight: '600' }}>
                                {enviando ? 'Guardando...' : '+ Agregar'}
                            </button>
                        </form>
                    </div>
                )}
            </div>
        </Layout>
    );
}
