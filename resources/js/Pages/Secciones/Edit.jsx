import { useState } from 'react';
import { Link, router, usePage } from '@inertiajs/react';
import Layout from '../../Components/Layout';

export default function Edit() {
    const { seccion, docentes, errors } = usePage().props;
    const [form, setForm] = useState({
        docente_titular_id: seccion.docente_titular_id ?? '',
        capacidad: seccion.capacidad ?? 30,
    });
    const [loading, setLoading] = useState(false);

    const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

    const handleSubmit = (e) => {
        e.preventDefault();
        setLoading(true);
        router.put(`/secciones/${seccion.id}`, form, { onError: () => setLoading(false) });
    };

    const s = {
        label: { display: 'block', fontSize: '0.8125rem', fontWeight: '600', color: '#374151', marginBottom: '0.375rem' },
        input: { width: '100%', padding: '0.5rem 0.75rem', border: '1.5px solid #d1d5db', borderRadius: '0.5rem', boxSizing: 'border-box', fontSize: '0.875rem' },
        err:   { color: '#dc2626', fontSize: '0.75rem', marginTop: '0.25rem' },
        field: { marginBottom: '1.25rem' },
        fijo:  { padding: '0.5rem 0.75rem', backgroundColor: '#f9fafb', border: '1.5px solid #e5e7eb', borderRadius: '0.5rem', fontSize: '0.875rem', color: '#6b7280' },
    };

    const turnos = { 'mañana': 'Mañana', manana: 'Mañana', tarde: 'Tarde', vespertino: 'Vespertino' };

    return (
        <Layout titulo="Editar sección" volver={`/secciones/${seccion.id}`}>
            <div style={{ maxWidth: '580px' }}>
                <div style={{ backgroundColor: 'white', borderRadius: '0.75rem', padding: '2rem', boxShadow: '0 1px 4px rgba(0,0,0,0.08)' }}>
                    <h2 style={{ margin: '0 0 0.375rem', fontSize: '1.125rem', fontWeight: '700', color: '#111827' }}>Editar sección</h2>
                    <p style={{ margin: '0 0 1.5rem', fontSize: '0.8125rem', color: '#6b7280' }}>
                        {seccion.grado}° {seccion.division?.toUpperCase()} — {turnos[seccion.turno] || seccion.turno}
                    </p>

                    <div style={{ backgroundColor: '#eff6ff', color: '#1d4ed8', padding: '0.75rem 1rem', borderRadius: '0.5rem', marginBottom: '1.5rem', fontSize: '0.8125rem', borderLeft: '4px solid #3b82f6' }}>
                        ℹ️ Grado, división, turno y ciclo lectivo no se pueden modificar una vez creada la sección. Si te equivocaste, eliminala (si no tiene alumnos inscriptos) y creá una nueva.
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '0.75rem', marginBottom: '1.5rem' }}>
                        <div>
                            <label style={s.label}>Grado</label>
                            <div style={s.fijo}>{seccion.grado}°</div>
                        </div>
                        <div>
                            <label style={s.label}>División</label>
                            <div style={s.fijo}>{seccion.division?.toUpperCase()}</div>
                        </div>
                        <div>
                            <label style={s.label}>Ciclo lectivo</label>
                            <div style={s.fijo}>{seccion.ciclo_lectivo?.anio ?? '—'}</div>
                        </div>
                    </div>

                    <form onSubmit={handleSubmit}>
                        <div style={s.field}>
                            <label style={s.label}>Docente titular</label>
                            <select value={form.docente_titular_id} onChange={e => set('docente_titular_id', e.target.value)}
                                style={{ ...s.input, borderColor: errors?.docente_titular_id ? '#ef4444' : '#d1d5db' }}>
                                <option value="">Sin asignar</option>
                                {docentes?.map(d => <option key={d.id} value={d.id}>{d.apellido}, {d.nombre}</option>)}
                            </select>
                            {errors?.docente_titular_id && <p style={s.err}>{errors.docente_titular_id}</p>}
                        </div>

                        <div style={s.field}>
                            <label style={s.label}>Capacidad</label>
                            <input type="number" min="1" max="50" value={form.capacidad} onChange={e => set('capacidad', e.target.value)}
                                style={{ ...s.input, borderColor: errors?.capacidad ? '#ef4444' : '#d1d5db' }} />
                            {errors?.capacidad && <p style={s.err}>{errors.capacidad}</p>}
                        </div>

                        <div style={{ display: 'flex', gap: '0.75rem' }}>
                            <button type="submit" disabled={loading} style={{ backgroundColor: loading ? '#93c5fd' : '#2563eb', color: 'white', padding: '0.625rem 1.5rem', borderRadius: '0.5rem', border: 'none', cursor: loading ? 'not-allowed' : 'pointer', fontWeight: '600' }}>
                                {loading ? 'Guardando...' : 'Guardar cambios'}
                            </button>
                            <Link href={`/secciones/${seccion.id}`} style={{ backgroundColor: '#f3f4f6', color: '#374151', padding: '0.625rem 1.5rem', borderRadius: '0.5rem', textDecoration: 'none', fontWeight: '600' }}>Cancelar</Link>
                        </div>
                    </form>
                </div>
            </div>
        </Layout>
    );
}
