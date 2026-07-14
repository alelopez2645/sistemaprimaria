import { useState } from 'react';
import { Link, router, usePage } from '@inertiajs/react';
import Layout from '../../Components/Layout';

export default function Edit() {
    const { calificacion, periodos, errors: serverErrors } = usePage().props;

    const [form, setForm] = useState({
        escala: calificacion.escala ?? 'numerica',
        calificacion: calificacion.calificacion ?? '',
        calificacion_conceptual: calificacion.calificacion_conceptual ?? 'MB',
        observaciones: calificacion.observaciones ?? '',
    });
    const [errors, setErrors] = useState(serverErrors ?? {});
    const [loading, setLoading] = useState(false);

    const set = (k, v) => {
        setForm(f => ({ ...f, [k]: v }));
        if (errors[k]) setErrors(e => ({ ...e, [k]: undefined }));
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        setLoading(true);
        router.put(`/calificaciones/${calificacion.id}`, form, {
            onError: (errs) => { setErrors(errs); setLoading(false); },
        });
    };

    const s = {
        label: { display: 'block', fontSize: '0.8125rem', fontWeight: '600', color: '#374151', marginBottom: '0.375rem' },
        input: { width: '100%', padding: '0.5rem 0.75rem', border: '1.5px solid #d1d5db', borderRadius: '0.5rem', boxSizing: 'border-box', fontSize: '0.875rem' },
        err:   { color: '#dc2626', fontSize: '0.75rem', marginTop: '0.25rem' },
        field: { marginBottom: '1.25rem' },
    };

    const periodoLabel = (periodos || {})[calificacion.periodo] ?? calificacion.periodo;

    return (
        <Layout titulo="Editar Calificacion" volver="/calificaciones">
            <div style={{ maxWidth: '640px' }}>
                <div style={{ backgroundColor: 'white', borderRadius: '0.75rem', padding: '2rem', boxShadow: '0 1px 4px rgba(0,0,0,0.08)' }}>
                    <h2 style={{ margin: '0 0 0.25rem', fontSize: '1.125rem', fontWeight: '700', color: '#111827' }}>
                        Editar Calificacion
                    </h2>
                    <p style={{ margin: '0 0 1.5rem', fontSize: '0.875rem', color: '#6b7280' }}>
                        {calificacion.alumno?.apellido}, {calificacion.alumno?.nombre} — {calificacion.materia?.nombre}
                    </p>

                    {/* ── Información de solo lectura ──────────────────────────── */}
                    <div style={{ backgroundColor: '#f9fafb', border: '1px solid #e5e7eb', borderRadius: '0.5rem', padding: '1rem', marginBottom: '1.5rem' }}>
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                            <div>
                                <p style={{ color: '#6b7280', fontSize: '0.75rem', margin: '0 0 0.25rem', textTransform: 'uppercase', letterSpacing: '0.05em', fontWeight: '600' }}>Sección</p>
                                <p style={{ color: '#1f2937', margin: 0, fontSize: '0.875rem' }}>
                                    {calificacion.seccion?.grado}° {calificacion.seccion?.division?.toUpperCase()} — {calificacion.seccion?.turno}
                                </p>
                            </div>
                            <div>
                                <p style={{ color: '#6b7280', fontSize: '0.75rem', margin: '0 0 0.25rem', textTransform: 'uppercase', letterSpacing: '0.05em', fontWeight: '600' }}>Período</p>
                                <p style={{ color: '#1f2937', margin: 0, fontSize: '0.875rem', fontWeight: '600' }}>
                                    {periodoLabel}
                                </p>
                            </div>
                        </div>
                    </div>

                    <form onSubmit={handleSubmit}>
                        <div style={s.field}>
                            <label style={s.label}>Tipo de escala *</label>
                            <select value={form.escala} onChange={e => set('escala', e.target.value)} style={s.input}>
                                <option value="numerica">Numerica (1-10)</option>
                                <option value="conceptual">Conceptual (MB/B/R/I)</option>
                            </select>
                            {errors?.escala && <p style={s.err}>{errors.escala}</p>}
                        </div>

                        {form.escala === 'numerica' ? (
                            <div style={s.field}>
                                <label style={s.label}>Calificacion (0-10) *</label>
                                <input
                                    type="number" min="0" max="10" step="0.1"
                                    value={form.calificacion}
                                    onChange={e => set('calificacion', e.target.value)}
                                    style={{ ...s.input, borderColor: errors?.calificacion ? '#ef4444' : '#d1d5db', fontSize: '1.25rem', fontWeight: '700', textAlign: 'center' }}
                                    required
                                />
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
                                {errors?.calificacion_conceptual && <p style={s.err}>{errors.calificacion_conceptual}</p>}
                            </div>
                        )}

                        {['final', 'if1', 'if2'].includes(calificacion.periodo) && (
                            <div style={{ backgroundColor: '#eff6ff', border: '1px solid #bfdbfe', borderRadius: '0.5rem', padding: '0.75rem 1rem', marginBottom: '1.25rem', fontSize: '0.8125rem', color: '#1e40af' }}>
                                ℹ️ Al guardar, la <strong>Calificación Definitiva</strong> de este alumno en esta materia
                                se recalculará automáticamente según corresponda.
                            </div>
                        )}

                        <div style={s.field}>
                            <label style={s.label}>Observaciones del docente</label>
                            <textarea
                                value={form.observaciones}
                                onChange={e => set('observaciones', e.target.value)}
                                rows={3}
                                placeholder="Notas cualitativas sobre el desempeño del alumno..."
                                style={{ ...s.input, resize: 'vertical' }}
                            />
                            {errors?.observaciones && <p style={s.err}>{errors.observaciones}</p>}
                        </div>

                        <div style={{ display: 'flex', gap: '0.75rem', marginTop: '0.5rem' }}>
                            <button type="submit" disabled={loading} style={{ backgroundColor: loading ? '#93c5fd' : '#2563eb', color: 'white', padding: '0.625rem 1.5rem', borderRadius: '0.5rem', border: 'none', cursor: loading ? 'not-allowed' : 'pointer', fontWeight: '600' }}>
                                {loading ? 'Guardando...' : 'Guardar Cambios'}
                            </button>
                            <Link href="/calificaciones" style={{ backgroundColor: '#f3f4f6', color: '#374151', padding: '0.625rem 1.5rem', borderRadius: '0.5rem', textDecoration: 'none', fontWeight: '600' }}>
                                Cancelar
                            </Link>
                        </div>
                    </form>
                </div>
            </div>
        </Layout>
    );
}
