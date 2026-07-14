import { useState } from 'react';
import { Link, router, usePage } from '@inertiajs/react';
import Layout from '../../Components/Layout';

export default function Edit() {
    const { ciclo, periodos, hayOtroActivo, errors } = usePage().props;

    const [form, setForm] = useState({
        fecha_inicio: ciclo.fecha_inicio?.slice(0, 10) ?? '',
        fecha_fin: ciclo.fecha_fin?.slice(0, 10) ?? '',
        observaciones: ciclo.observaciones ?? '',
    });
    const [savingGeneral, setSavingGeneral] = useState(false);

    const [nuevoPeriodo, setNuevoPeriodo] = useState({ etiqueta: '', fecha_inicio: '', fecha_fin: '' });
    const [agregando, setAgregando] = useState(false);

    const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

    const s = {
        label: { display: 'block', fontSize: '0.8125rem', fontWeight: '600', color: '#374151', marginBottom: '0.375rem' },
        input: { width: '100%', padding: '0.5rem 0.75rem', border: '1.5px solid #d1d5db', borderRadius: '0.5rem', boxSizing: 'border-box', fontSize: '0.875rem' },
        err: { color: '#dc2626', fontSize: '0.75rem', marginTop: '0.25rem' },
        field: { marginBottom: '1.25rem' },
        card: { backgroundColor: 'white', borderRadius: '0.75rem', padding: '1.75rem', boxShadow: '0 1px 4px rgba(0,0,0,0.08)', marginBottom: '1.5rem' },
    };

    const guardarGeneral = (e) => {
        e.preventDefault();
        setSavingGeneral(true);
        router.put(`/ciclos-lectivos/${ciclo.id}`, form, { onFinish: () => setSavingGeneral(false) });
    };

    const activar = () => {
        if (confirm('Activar este ciclo lectivo?')) router.post(`/ciclos-lectivos/${ciclo.id}/activar`);
    };

    const cerrarCiclo = () => {
        if (confirm('Cerrar el ciclo lectivo? Esta accion no se puede deshacer.')) router.post(`/ciclos-lectivos/${ciclo.id}/cerrar`);
    };

    const cerrarPeriodo = (clave, etiqueta) => {
        if (confirm(`Cerrar el periodo "${etiqueta}"? No se podran cargar/editar calificaciones.`)) {
            router.post(`/ciclos-lectivos/${ciclo.id}/cerrar-periodo`, { periodo: clave }, { preserveScroll: true });
        }
    };

    const reabrirPeriodo = (clave, etiqueta) => {
        const motivo = prompt(`Motivo para reabrir "${etiqueta}" (queda registrado en auditoria):`);
        if (motivo) router.post(`/ciclos-lectivos/${ciclo.id}/reabrir-periodo`, { periodo: clave, motivo }, { preserveScroll: true });
    };

    const guardarFechasPeriodo = (periodo, fecha_inicio, fecha_fin) => {
        router.put(`/ciclos-lectivos/${ciclo.id}/periodos/${periodo.id}`, {
            etiqueta: periodo.etiqueta,
            fecha_inicio: fecha_inicio || null,
            fecha_fin: fecha_fin || null,
        }, { preserveScroll: true });
    };

    const eliminarPeriodo = (periodo) => {
        if (confirm(`Eliminar la etapa "${periodo.etiqueta}"? Esta accion no se puede deshacer.`)) {
            router.delete(`/ciclos-lectivos/${ciclo.id}/periodos/${periodo.id}`, { preserveScroll: true });
        }
    };

    const agregarPeriodo = (e) => {
        e.preventDefault();
        setAgregando(true);
        router.post(`/ciclos-lectivos/${ciclo.id}/periodos`, nuevoPeriodo, {
            preserveScroll: true,
            onSuccess: () => setNuevoPeriodo({ etiqueta: '', fecha_inicio: '', fecha_fin: '' }),
            onFinish: () => setAgregando(false),
        });
    };

    const colEstado = {
        activo: { bg: '#dcfce7', color: '#166534', label: 'Activo' },
        preparacion: { bg: '#fef3c7', color: '#92400e', label: 'En preparacion' },
        cerrado: { bg: '#f3f4f6', color: '#6b7280', label: 'Cerrado' },
    };
    const c = colEstado[ciclo.estado] || colEstado.cerrado;

    return (
        <Layout titulo={`Editar Ciclo ${ciclo.anio}`} volver="/ciclos-lectivos">
            <div style={{ maxWidth: '720px' }}>
                {/* Estado y acciones generales */}
                <div style={s.card}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                            <h2 style={{ margin: 0, fontSize: '1.25rem', fontWeight: '800', color: '#111827' }}>Ciclo {ciclo.anio}</h2>
                            <span style={{ backgroundColor: c.bg, color: c.color, padding: '0.25rem 0.75rem', borderRadius: '9999px', fontWeight: '700', fontSize: '0.8rem' }}>{c.label}</span>
                        </div>
                        <div style={{ display: 'flex', gap: '0.5rem' }}>
                            {ciclo.estado === 'preparacion' && (
                                <button onClick={activar} disabled={hayOtroActivo} title={hayOtroActivo ? 'Cerra el ciclo activo antes de activar este' : ''}
                                    style={{ backgroundColor: hayOtroActivo ? '#f3f4f6' : '#dcfce7', color: hayOtroActivo ? '#9ca3af' : '#166534', padding: '0.5rem 1rem', border: 'none', borderRadius: '0.5rem', cursor: hayOtroActivo ? 'not-allowed' : 'pointer', fontWeight: '600', fontSize: '0.8125rem' }}>
                                    Activar ciclo
                                </button>
                            )}
                            {ciclo.estado === 'activo' && (
                                <button onClick={cerrarCiclo} style={{ backgroundColor: '#fee2e2', color: '#dc2626', padding: '0.5rem 1rem', border: 'none', borderRadius: '0.5rem', cursor: 'pointer', fontWeight: '600', fontSize: '0.8125rem' }}>
                                    Cerrar ciclo
                                </button>
                            )}
                        </div>
                    </div>
                    {hayOtroActivo && ciclo.estado === 'preparacion' && (
                        <p style={{ margin: '-1rem 0 1rem', fontSize: '0.8125rem', color: '#92400e', backgroundColor: '#fef3c7', padding: '0.625rem 0.875rem', borderRadius: '0.5rem' }}>
                            Ya hay otro ciclo activo. Cerralo primero para poder activar este.
                        </p>
                    )}

                    <form onSubmit={guardarGeneral}>
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                            <div style={s.field}>
                                <label style={s.label}>Fecha de inicio *</label>
                                <input type="date" value={form.fecha_inicio} onChange={e => set('fecha_inicio', e.target.value)}
                                    style={{ ...s.input, borderColor: errors?.fecha_inicio ? '#ef4444' : '#d1d5db' }} required />
                                {errors?.fecha_inicio && <p style={s.err}>{errors.fecha_inicio}</p>}
                            </div>
                            <div style={s.field}>
                                <label style={s.label}>Fecha de fin *</label>
                                <input type="date" value={form.fecha_fin} onChange={e => set('fecha_fin', e.target.value)}
                                    style={{ ...s.input, borderColor: errors?.fecha_fin ? '#ef4444' : '#d1d5db' }} required />
                                {errors?.fecha_fin && <p style={s.err}>{errors.fecha_fin}</p>}
                            </div>
                        </div>
                        <div style={s.field}>
                            <label style={s.label}>Observaciones</label>
                            <textarea value={form.observaciones} onChange={e => set('observaciones', e.target.value)} rows={3}
                                placeholder="Notas internas sobre este ciclo lectivo..." style={{ ...s.input, resize: 'vertical' }} />
                        </div>
                        <button type="submit" disabled={savingGeneral} style={{ backgroundColor: savingGeneral ? '#93c5fd' : '#2563eb', color: 'white', padding: '0.5rem 1.25rem', borderRadius: '0.5rem', border: 'none', cursor: savingGeneral ? 'not-allowed' : 'pointer', fontWeight: '600', fontSize: '0.875rem' }}>
                            {savingGeneral ? 'Guardando...' : 'Guardar cambios'}
                        </button>
                    </form>
                </div>

                {/* Periodos / etapas de evaluacion */}
                <div style={s.card}>
                    <h3 style={{ margin: '0 0 0.25rem', fontSize: '1.0625rem', fontWeight: '700', color: '#111827' }}>Etapas de evaluación</h3>
                    <p style={{ margin: '0 0 1.25rem', fontSize: '0.8125rem', color: '#6b7280' }}>
                        Los 7 períodos normativos DGE no se pueden eliminar. Podés configurarles fecha límite de carga de notas, cerrarlos/reabrirlos, o agregar etapas adicionales propias del ciclo.
                    </p>

                    <div style={{ display: 'grid', gap: '0.75rem' }}>
                        {periodos.map(p => (
                            <PeriodoRow key={p.id} periodo={p}
                                onGuardarFechas={guardarFechasPeriodo}
                                onCerrar={() => cerrarPeriodo(p.clave, p.etiqueta)}
                                onReabrir={() => reabrirPeriodo(p.clave, p.etiqueta)}
                                onEliminar={p.personalizado ? () => eliminarPeriodo(p) : null}
                            />
                        ))}
                    </div>

                    <hr style={{ margin: '1.5rem 0', border: 'none', borderTop: '1px solid #f3f4f6' }} />

                    <h4 style={{ margin: '0 0 0.75rem', fontSize: '0.875rem', fontWeight: '700', color: '#374151' }}>+ Agregar nueva etapa</h4>
                    <form onSubmit={agregarPeriodo} style={{ display: 'grid', gridTemplateColumns: '2fr 1fr 1fr auto', gap: '0.625rem', alignItems: 'end' }}>
                        <div>
                            <label style={s.label}>Nombre *</label>
                            <input type="text" value={nuevoPeriodo.etiqueta} onChange={e => setNuevoPeriodo(f => ({ ...f, etiqueta: e.target.value }))}
                                placeholder="Ej: Recuperatorio Diciembre" style={s.input} required />
                        </div>
                        <div>
                            <label style={s.label}>Desde</label>
                            <input type="date" value={nuevoPeriodo.fecha_inicio} onChange={e => setNuevoPeriodo(f => ({ ...f, fecha_inicio: e.target.value }))} style={s.input} />
                        </div>
                        <div>
                            <label style={s.label}>Hasta</label>
                            <input type="date" value={nuevoPeriodo.fecha_fin} onChange={e => setNuevoPeriodo(f => ({ ...f, fecha_fin: e.target.value }))} style={s.input} />
                        </div>
                        <button type="submit" disabled={agregando} style={{ backgroundColor: agregando ? '#93c5fd' : '#2563eb', color: 'white', padding: '0.5rem 1rem', borderRadius: '0.5rem', border: 'none', cursor: agregando ? 'not-allowed' : 'pointer', fontWeight: '600', fontSize: '0.8125rem', height: '2.375rem' }}>
                            Agregar
                        </button>
                    </form>
                    {errors?.etiqueta && <p style={s.err}>{errors.etiqueta}</p>}

                    <div style={{ backgroundColor: '#eff6ff', border: '1px solid #bfdbfe', borderRadius: '0.5rem', padding: '0.75rem 1rem', marginTop: '1.25rem', fontSize: '0.75rem', color: '#1d4ed8' }}>
                        ℹ️ Las etapas nuevas quedan disponibles para cargar calificaciones, pero no participan del cálculo automático de Calificación Definitiva (que sigue basado en Nota Final y las Etapas de Acompañamiento normativas).
                    </div>
                </div>

                <Link href="/ciclos-lectivos" style={{ color: '#6b7280', textDecoration: 'none', fontSize: '0.875rem', fontWeight: '600' }}>← Volver al listado</Link>
            </div>
        </Layout>
    );
}

function PeriodoRow({ periodo, onGuardarFechas, onCerrar, onReabrir, onEliminar }) {
    const [fechaInicio, setFechaInicio] = useState(periodo.fecha_inicio?.slice(0, 10) ?? '');
    const [fechaFin, setFechaFin] = useState(periodo.fecha_fin?.slice(0, 10) ?? '');
    const [dirty, setDirty] = useState(false);

    const cambiar = (setter) => (e) => { setter(e.target.value); setDirty(true); };

    const guardar = () => {
        onGuardarFechas(periodo, fechaInicio, fechaFin);
        setDirty(false);
    };

    return (
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', flexWrap: 'wrap', padding: '0.75rem', backgroundColor: periodo.cerrado ? '#f9fafb' : '#fafafa', borderRadius: '0.5rem', border: '1px solid #f3f4f6' }}>
            <div style={{ minWidth: '190px', flex: '1 1 190px' }}>
                <span style={{ fontWeight: '700', fontSize: '0.875rem', color: periodo.cerrado ? '#6b7280' : '#111827' }}>{periodo.etiqueta}</span>
                {periodo.personalizado && <span style={{ marginLeft: '0.5rem', fontSize: '0.6875rem', fontWeight: '700', color: '#1d4ed8', backgroundColor: '#eff6ff', padding: '0.125rem 0.5rem', borderRadius: '9999px' }}>Personalizada</span>}
                {periodo.cerrado && <span style={{ marginLeft: '0.5rem', fontSize: '0.6875rem', fontWeight: '700', color: '#dc2626' }}>Cerrado</span>}
            </div>
            <input type="date" value={fechaInicio} onChange={cambiar(setFechaInicio)} style={{ padding: '0.375rem 0.5rem', border: '1.5px solid #d1d5db', borderRadius: '0.375rem', fontSize: '0.8125rem' }} />
            <span style={{ color: '#9ca3af', fontSize: '0.8125rem' }}>→</span>
            <input type="date" value={fechaFin} onChange={cambiar(setFechaFin)} style={{ padding: '0.375rem 0.5rem', border: '1.5px solid #d1d5db', borderRadius: '0.375rem', fontSize: '0.8125rem' }} />
            {dirty && (
                <button onClick={guardar} style={{ backgroundColor: '#2563eb', color: 'white', border: 'none', borderRadius: '0.375rem', padding: '0.375rem 0.75rem', fontSize: '0.75rem', fontWeight: '600', cursor: 'pointer' }}>
                    Guardar fechas
                </button>
            )}
            <div style={{ marginLeft: 'auto', display: 'flex', gap: '0.5rem' }}>
                {periodo.cerrado ? (
                    <button onClick={onReabrir} style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: '0.75rem', color: '#2563eb', fontWeight: '700' }}>Reabrir</button>
                ) : (
                    <button onClick={onCerrar} style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: '0.75rem', color: '#dc2626', fontWeight: '700' }}>Cerrar</button>
                )}
                {onEliminar && (
                    <button onClick={onEliminar} style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: '0.75rem', color: '#9ca3af', fontWeight: '700' }}>Eliminar</button>
                )}
            </div>
        </div>
    );
}
