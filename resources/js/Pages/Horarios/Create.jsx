import { useState } from 'react';
import { Link, router, usePage } from '@inertiajs/react';
import Layout from '../../Components/Layout';

export default function Create() {
    const { seccion, materias, docentes, dias, errors } = usePage().props;
    const [form, setForm] = useState({
        seccion_id: seccion.id, materia_id: '', docente_id: '',
        dia_semana: 'lunes', hora_inicio: '', hora_fin: '', aula: '',
    });
    const [loading, setLoading] = useState(false);

    const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

    const handleSubmit = (e) => {
        e.preventDefault();
        setLoading(true);
        router.post('/horarios', form, { onError: () => setLoading(false) });
    };

    const s = {
        label: { display: 'block', fontSize: '0.8125rem', fontWeight: '600', color: '#374151', marginBottom: '0.375rem' },
        input: { width: '100%', padding: '0.5rem 0.75rem', border: '1.5px solid #d1d5db', borderRadius: '0.5rem', boxSizing: 'border-box', fontSize: '0.875rem' },
        err:   { color: '#dc2626', fontSize: '0.75rem', marginTop: '0.25rem' },
        field: { marginBottom: '1.25rem' },
    };

    return (
        <Layout titulo="Agregar clase al horario" volver={`/horarios/seccion/${seccion.id}`}>
            <div style={{ maxWidth: '580px' }}>
                <div style={{ backgroundColor: 'white', borderRadius: '0.75rem', padding: '2rem', boxShadow: '0 1px 4px rgba(0,0,0,0.08)' }}>
                    <h2 style={{ margin: '0 0 0.375rem', fontSize: '1.125rem', fontWeight: '700', color: '#111827' }}>Agregar clase al horario</h2>
                    <p style={{ margin: '0 0 1.5rem', fontSize: '0.8125rem', color: '#6b7280' }}>
                        Sección {seccion.grado}° {seccion.division?.toUpperCase()}
                    </p>

                    {errors?.hora_inicio && (
                        <div style={{ backgroundColor: '#fee2e2', color: '#991b1b', padding: '0.75rem 1rem', borderRadius: '0.5rem', marginBottom: '1.25rem', fontSize: '0.8125rem', borderLeft: '4px solid #dc2626' }}>
                            ⚠️ {errors.hora_inicio}
                        </div>
                    )}

                    <form onSubmit={handleSubmit}>
                        <div style={s.field}>
                            <label style={s.label}>Materia *</label>
                            <select value={form.materia_id} onChange={e => set('materia_id', e.target.value)}
                                style={{ ...s.input, borderColor: errors?.materia_id ? '#ef4444' : '#d1d5db' }} required>
                                <option value="">Seleccionar...</option>
                                {materias?.map(m => <option key={m.id} value={m.id}>{m.nombre}</option>)}
                            </select>
                            {errors?.materia_id && <p style={s.err}>{errors.materia_id}</p>}
                        </div>

                        <div style={s.field}>
                            <label style={s.label}>Docente *</label>
                            <select value={form.docente_id} onChange={e => set('docente_id', e.target.value)}
                                style={{ ...s.input, borderColor: errors?.docente_id ? '#ef4444' : '#d1d5db' }} required>
                                <option value="">Seleccionar...</option>
                                {docentes?.map(d => <option key={d.id} value={d.id}>{d.apellido}, {d.nombre}</option>)}
                            </select>
                            {errors?.docente_id && <p style={s.err}>{errors.docente_id}</p>}
                        </div>

                        <div style={s.field}>
                            <label style={s.label}>Día *</label>
                            <select value={form.dia_semana} onChange={e => set('dia_semana', e.target.value)} style={s.input} required>
                                {Object.entries(dias).map(([clave, label]) => <option key={clave} value={clave}>{label}</option>)}
                            </select>
                        </div>

                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                            <div style={s.field}>
                                <label style={s.label}>Hora inicio *</label>
                                <input type="time" value={form.hora_inicio} onChange={e => set('hora_inicio', e.target.value)}
                                    style={{ ...s.input, borderColor: errors?.hora_inicio ? '#ef4444' : '#d1d5db' }} required />
                            </div>
                            <div style={s.field}>
                                <label style={s.label}>Hora fin *</label>
                                <input type="time" value={form.hora_fin} onChange={e => set('hora_fin', e.target.value)}
                                    style={{ ...s.input, borderColor: errors?.hora_fin ? '#ef4444' : '#d1d5db' }} required />
                                {errors?.hora_fin && <p style={s.err}>{errors.hora_fin}</p>}
                            </div>
                        </div>

                        <div style={s.field}>
                            <label style={s.label}>Aula (opcional)</label>
                            <input type="text" value={form.aula} onChange={e => set('aula', e.target.value)} style={s.input} placeholder="Ej: Aula 3, Patio, Sala de informática..." />
                        </div>

                        <div style={{ display: 'flex', gap: '0.75rem' }}>
                            <button type="submit" disabled={loading} style={{ backgroundColor: loading ? '#93c5fd' : '#2563eb', color: 'white', padding: '0.625rem 1.5rem', borderRadius: '0.5rem', border: 'none', cursor: loading ? 'not-allowed' : 'pointer', fontWeight: '600' }}>
                                {loading ? 'Guardando...' : 'Agregar clase'}
                            </button>
                            <Link href={`/horarios/seccion/${seccion.id}`} style={{ backgroundColor: '#f3f4f6', color: '#374151', padding: '0.625rem 1.5rem', borderRadius: '0.5rem', textDecoration: 'none', fontWeight: '600' }}>Cancelar</Link>
                        </div>
                    </form>
                </div>
            </div>
        </Layout>
    );
}
