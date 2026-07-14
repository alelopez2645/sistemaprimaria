import { useState } from 'react';
import { Link, router, usePage } from '@inertiajs/react';
import Layout from '../../Components/Layout';

export default function Create() {
    const { errors } = usePage().props;
    const [form, setForm] = useState({ nombre: '', horas_semanales: '', es_obligatoria: true, descripcion: '' });
    const [loading, setLoading] = useState(false);

    const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

    const handleSubmit = (e) => {
        e.preventDefault();
        setLoading(true);
        router.post('/materias', form, { onError: () => setLoading(false) });
    };

    const s = {
        label: { display: 'block', fontSize: '0.8125rem', fontWeight: '600', color: '#374151', marginBottom: '0.375rem' },
        input: { width: '100%', padding: '0.5rem 0.75rem', border: '1.5px solid #d1d5db', borderRadius: '0.5rem', boxSizing: 'border-box', fontSize: '0.875rem' },
        err:   { color: '#dc2626', fontSize: '0.75rem', marginTop: '0.25rem' },
        field: { marginBottom: '1.25rem' },
    };

    return (
        <Layout titulo="Nueva Materia" volver="/materias">
            <div style={{ maxWidth: '520px' }}>
                <div style={{ backgroundColor: 'white', borderRadius: '0.75rem', padding: '2rem', boxShadow: '0 1px 4px rgba(0,0,0,0.08)' }}>
                    <h2 style={{ margin: '0 0 1.5rem', fontSize: '1.125rem', fontWeight: '700', color: '#111827' }}>Nueva Materia</h2>

                    <form onSubmit={handleSubmit}>
                        <div style={s.field}>
                            <label style={s.label}>Nombre *</label>
                            <input type="text" value={form.nombre} onChange={e => set('nombre', e.target.value)}
                                placeholder="Ej: Matemática, Lengua, Ciencias Naturales..."
                                style={{ ...s.input, borderColor: errors?.nombre ? '#ef4444' : '#d1d5db' }} required />
                            {errors?.nombre && <p style={s.err}>{errors.nombre}</p>}
                        </div>

                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                            <div style={s.field}>
                                <label style={s.label}>Horas semanales</label>
                                <input type="number" min="1" max="40" value={form.horas_semanales} onChange={e => set('horas_semanales', e.target.value)}
                                    placeholder="Ej: 5" style={s.input} />
                            </div>

                            <div style={s.field}>
                                <label style={s.label}>Obligatoria</label>
                                <select value={form.es_obligatoria ? '1' : '0'} onChange={e => set('es_obligatoria', e.target.value === '1')} style={s.input}>
                                    <option value="1">Sí</option>
                                    <option value="0">No (optativa)</option>
                                </select>
                            </div>
                        </div>

                        <div style={s.field}>
                            <label style={s.label}>Descripción</label>
                            <textarea value={form.descripcion} onChange={e => set('descripcion', e.target.value)}
                                rows={3} placeholder="Descripción breve de la materia..." style={{ ...s.input, resize: 'vertical' }} />
                        </div>

                        <div style={{ display: 'flex', gap: '0.75rem' }}>
                            <button type="submit" disabled={loading} style={{ backgroundColor: loading ? '#93c5fd' : '#2563eb', color: 'white', padding: '0.625rem 1.5rem', borderRadius: '0.5rem', border: 'none', cursor: loading ? 'not-allowed' : 'pointer', fontWeight: '600' }}>
                                {loading ? 'Guardando...' : 'Crear Materia'}
                            </button>
                            <Link href="/materias" style={{ backgroundColor: '#f3f4f6', color: '#374151', padding: '0.625rem 1.5rem', borderRadius: '0.5rem', textDecoration: 'none', fontWeight: '600' }}>Cancelar</Link>
                        </div>
                    </form>
                </div>
            </div>
        </Layout>
    );
}
