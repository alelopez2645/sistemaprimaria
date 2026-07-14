import { useState } from 'react';
import { Link, router, usePage } from '@inertiajs/react';
import Layout from '../../Components/Layout';

export default function Create() {
    const { ciclos, docentes, errors } = usePage().props;
    const [form, setForm] = useState({ ciclo_lectivo_id: '', grado: '', division: '', turno: 'manana', docente_titular_id: '', capacidad: 30 });
    const [loading, setLoading] = useState(false);

    const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

    const handleSubmit = (e) => {
        e.preventDefault();
        setLoading(true);
        router.post('/secciones', form, { onError: () => setLoading(false) });
    };

    const s = {
        label: { display: 'block', fontSize: '0.8125rem', fontWeight: '600', color: '#374151', marginBottom: '0.375rem' },
        input: { width: '100%', padding: '0.5rem 0.75rem', border: '1.5px solid #d1d5db', borderRadius: '0.5rem', boxSizing: 'border-box', fontSize: '0.875rem' },
        err:   { color: '#dc2626', fontSize: '0.75rem', marginTop: '0.25rem' },
        field: { marginBottom: '1.25rem' },
    };

    return (
        <Layout titulo="Nueva Sección" volver="/secciones">
            <div style={{ maxWidth: '580px' }}>
                <div style={{ backgroundColor: 'white', borderRadius: '0.75rem', padding: '2rem', boxShadow: '0 1px 4px rgba(0,0,0,0.08)' }}>
                    <h2 style={{ margin: '0 0 1.5rem', fontSize: '1.125rem', fontWeight: '700', color: '#111827' }}>Nueva Sección</h2>

                    <form onSubmit={handleSubmit}>
                        <div style={s.field}>
                            <label style={s.label}>Ciclo Lectivo *</label>
                            <select value={form.ciclo_lectivo_id} onChange={e => set('ciclo_lectivo_id', e.target.value)}
                                style={{ ...s.input, borderColor: errors?.ciclo_lectivo_id ? '#ef4444' : '#d1d5db' }} required>
                                <option value="">Seleccionar ciclo...</option>
                                {ciclos?.map(c => <option key={c.id} value={c.id}>Ciclo {c.anio} ({c.estado})</option>)}
                            </select>
                            {errors?.ciclo_lectivo_id && <p style={s.err}>{errors.ciclo_lectivo_id}</p>}
                        </div>

                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '1rem' }}>
                            <div style={s.field}>
                                <label style={s.label}>Grado *</label>
                                <select value={form.grado} onChange={e => set('grado', e.target.value)}
                                    style={{ ...s.input, borderColor: errors?.grado ? '#ef4444' : '#d1d5db' }} required>
                                    <option value="">—</option>
                                    {[1, 2, 3, 4, 5, 6, 7].map(g => <option key={g} value={g}>{g}°</option>)}
                                </select>
                                {errors?.grado && <p style={s.err}>{errors.grado}</p>}
                            </div>

                            <div style={s.field}>
                                <label style={s.label}>División *</label>
                                <select value={form.division} onChange={e => set('division', e.target.value)}
                                    style={{ ...s.input, borderColor: errors?.division ? '#ef4444' : '#d1d5db' }} required>
                                    <option value="">—</option>
                                    {['a', 'b', 'c', 'd', 'e'].map(d => <option key={d} value={d}>{d.toUpperCase()}</option>)}
                                </select>
                                {errors?.division && <p style={s.err}>{errors.division}</p>}
                            </div>

                            <div style={s.field}>
                                <label style={s.label}>Turno *</label>
                                <select value={form.turno} onChange={e => set('turno', e.target.value)} style={s.input} required>
                                    <option value="manana">Mañana</option>
                                    <option value="tarde">Tarde</option>
                                    <option value="vespertino">Vespertino</option>
                                </select>
                            </div>
                        </div>

                        <div style={s.field}>
                            <label style={s.label}>Docente Titular</label>
                            <select value={form.docente_titular_id} onChange={e => set('docente_titular_id', e.target.value)} style={s.input}>
                                <option value="">Sin asignar</option>
                                {docentes?.map(d => <option key={d.id} value={d.id}>{d.apellido}, {d.nombre}</option>)}
                            </select>
                        </div>

                        <div style={s.field}>
                            <label style={s.label}>Capacidad máxima</label>
                            <input type="number" min="1" max="50" value={form.capacidad} onChange={e => set('capacidad', e.target.value)} style={s.input} />
                        </div>

                        <div style={{ display: 'flex', gap: '0.75rem' }}>
                            <button type="submit" disabled={loading} style={{ backgroundColor: loading ? '#93c5fd' : '#2563eb', color: 'white', padding: '0.625rem 1.5rem', borderRadius: '0.5rem', border: 'none', cursor: loading ? 'not-allowed' : 'pointer', fontWeight: '600' }}>
                                {loading ? 'Guardando...' : 'Crear Sección'}
                            </button>
                            <Link href="/secciones" style={{ backgroundColor: '#f3f4f6', color: '#374151', padding: '0.625rem 1.5rem', borderRadius: '0.5rem', textDecoration: 'none', fontWeight: '600' }}>Cancelar</Link>
                        </div>
                    </form>
                </div>
            </div>
        </Layout>
    );
}
