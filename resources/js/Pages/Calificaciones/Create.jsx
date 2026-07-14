import { useState } from 'react';
import { Link, router, usePage } from '@inertiajs/react';
import Layout from '../../Components/Layout';

// 'definitiva' deliberadamente NO está en esta lista: se calcula sola
// (ver CalificacionDefinitivaService) y no puede cargarse a mano.
// La lista de períodos viene del backend (props.periodos): incluye los 7
// normativos DGE + cualquier período personalizado que el Director haya
// agregado al ciclo lectivo activo (ver CicloLectivo/Edit.jsx).

export default function Create() {
    const { secciones, materias, alumnos, periodos, errors } = usePage().props;
    const PERIODOS = periodos || {};
    const seccionInicial = new URLSearchParams(window.location.search).get('seccion_id') || '';
    const [form, setForm] = useState({ alumno_id: '', materia_id: '', seccion_id: seccionInicial, periodo: 'bim1', escala: 'numerica', calificacion: '', calificacion_conceptual: 'MB', observaciones: '' });
    const [loading, setLoading] = useState(false);

    const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

    const handleSubmit = (e) => {
        e.preventDefault();
        setLoading(true);
        router.post('/calificaciones', form, { onError: () => setLoading(false) });
    };

    const s = {
        label: { display: 'block', fontSize: '0.8125rem', fontWeight: '600', color: '#374151', marginBottom: '0.375rem' },
        input: { width: '100%', padding: '0.5rem 0.75rem', border: '1.5px solid #d1d5db', borderRadius: '0.5rem', boxSizing: 'border-box', fontSize: '0.875rem' },
        err:   { color: '#dc2626', fontSize: '0.75rem', marginTop: '0.25rem' },
        field: { marginBottom: '1.25rem' },
    };

    const esInstanciaAcompanamiento = ['if1', 'if2'].includes(form.periodo);

    return (
        <Layout titulo="Registrar Calificacion" volver="/calificaciones">
            <div style={{ maxWidth: '640px' }}>
                <div style={{ backgroundColor: 'white', borderRadius: '0.75rem', padding: '2rem', boxShadow: '0 1px 4px rgba(0,0,0,0.08)' }}>
                    <h2 style={{ margin: '0 0 1.5rem', fontSize: '1.125rem', fontWeight: '700', color: '#111827' }}>Nueva Calificacion</h2>

                    <form onSubmit={handleSubmit}>
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0 1rem' }}>

                            <div style={{ ...s.field, gridColumn: '1 / -1' }}>
                                <label style={s.label}>Alumno *</label>
                                <select value={form.alumno_id} onChange={e => set('alumno_id', e.target.value)} style={{ ...s.input, borderColor: errors?.alumno_id ? '#ef4444' : '#d1d5db' }} required>
                                    <option value="">Seleccionar alumno...</option>
                                    {alumnos?.map(a => <option key={a.id} value={a.id}>{a.apellido}, {a.nombre} ({a.legajo})</option>)}
                                </select>
                                {errors?.alumno_id && <p style={s.err}>{errors.alumno_id}</p>}
                            </div>

                            <div style={s.field}>
                                <label style={s.label}>Seccion *</label>
                                <select value={form.seccion_id} onChange={e => set('seccion_id', e.target.value)} style={{ ...s.input, borderColor: errors?.seccion_id ? '#ef4444' : '#d1d5db' }} required>
                                    <option value="">Seleccionar...</option>
                                    {secciones?.map(s => <option key={s.id} value={s.id}>{s.grado}° {s.division} — {s.turno} ({s.ciclo_lectivo?.anio})</option>)}
                                </select>
                                {errors?.seccion_id && <p style={s.err}>{errors.seccion_id}</p>}
                            </div>

                            <div style={s.field}>
                                <label style={s.label}>Materia *</label>
                                <select value={form.materia_id} onChange={e => set('materia_id', e.target.value)} style={{ ...s.input, borderColor: errors?.materia_id ? '#ef4444' : '#d1d5db' }} required>
                                    <option value="">Seleccionar...</option>
                                    {materias?.map(m => <option key={m.id} value={m.id}>{m.nombre}</option>)}
                                </select>
                                {errors?.materia_id && <p style={s.err}>{errors.materia_id}</p>}
                            </div>

                            <div style={{ ...s.field, gridColumn: '1 / -1' }}>
                                <label style={s.label}>Periodo *</label>
                                <select value={form.periodo} onChange={e => set('periodo', e.target.value)} style={s.input} required>
                                    {Object.entries(PERIODOS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
                                </select>
                                {errors?.periodo && <p style={s.err}>{errors.periodo}</p>}
                                {esInstanciaAcompanamiento && (
                                    <p style={{ fontSize: '0.75rem', color: '#6b7280', marginTop: '0.375rem' }}>
                                        ℹ️ Si esta nota es ≥ 6, la <strong>Calificación Definitiva</strong> se completará
                                        automáticamente con este valor.
                                    </p>
                                )}
                                {form.periodo === 'final' && (
                                    <p style={{ fontSize: '0.75rem', color: '#6b7280', marginTop: '0.375rem' }}>
                                        ℹ️ Si esta nota es ≥ 6, la <strong>Calificación Definitiva</strong> se completará
                                        automáticamente. Si es menor a 6, el alumno pasará a la 1ra Etapa de Acompañamiento.
                                    </p>
                                )}
                            </div>

                            <div style={s.field}>
                                <label style={s.label}>Tipo de escala *</label>
                                <select value={form.escala} onChange={e => set('escala', e.target.value)} style={s.input}>
                                    <option value="numerica">Numerica (1-10)</option>
                                    <option value="conceptual">Conceptual (MB/B/R/I)</option>
                                </select>
                            </div>

                            {form.escala === 'numerica' ? (
                                <div style={s.field}>
                                    <label style={s.label}>Calificacion (1-10) *</label>
                                    <input type="number" min="1" max="10" step="0.5" value={form.calificacion} onChange={e => set('calificacion', e.target.value)}
                                        style={{ ...s.input, borderColor: errors?.calificacion ? '#ef4444' : '#d1d5db', fontSize: '1.25rem', fontWeight: '700', textAlign: 'center' }} required />
                                    {errors?.calificacion && <p style={s.err}>{errors.calificacion}</p>}
                                </div>
                            ) : (
                                <div style={s.field}>
                                    <label style={s.label}>Calificacion conceptual *</label>
                                    <select value={form.calificacion_conceptual} onChange={e => set('calificacion_conceptual', e.target.value)} style={{ ...s.input, fontSize: '1rem', fontWeight: '700', textAlign: 'center' }}>
                                        <option value="MB">MB — Muy Bueno</option>
                                        <option value="B">B — Bueno</option>
                                        <option value="R">R — Regular</option>
                                        <option value="I">I — Insuficiente</option>
                                    </select>
                                </div>
                            )}

                            <div style={{ ...s.field, gridColumn: '1 / -1' }}>
                                <label style={s.label}>Observaciones del docente</label>
                                <textarea value={form.observaciones} onChange={e => set('observaciones', e.target.value)} rows={3}
                                    placeholder="Notas cualitativas sobre el desempeno del alumno..." style={{ ...s.input, resize: 'vertical' }} />
                            </div>
                        </div>

                        <div style={{ display: 'flex', gap: '0.75rem', marginTop: '0.5rem' }}>
                            <button type="submit" disabled={loading} style={{ backgroundColor: loading ? '#93c5fd' : '#2563eb', color: 'white', padding: '0.625rem 1.5rem', borderRadius: '0.5rem', border: 'none', cursor: loading ? 'not-allowed' : 'pointer', fontWeight: '600' }}>
                                {loading ? 'Guardando...' : 'Guardar Calificacion'}
                            </button>
                            <Link href="/calificaciones" style={{ backgroundColor: '#f3f4f6', color: '#374151', padding: '0.625rem 1.5rem', borderRadius: '0.5rem', textDecoration: 'none', fontWeight: '600' }}>Cancelar</Link>
                        </div>
                    </form>
                </div>
            </div>
        </Layout>
    );
}