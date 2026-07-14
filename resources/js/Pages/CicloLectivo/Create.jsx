import { useState } from 'react';
import { Link, router, usePage } from '@inertiajs/react';
import Layout from '../../Components/Layout';

export default function Create() {
    const { errors } = usePage().props;
    const anioActual = new Date().getFullYear();
    const [form, setForm] = useState({ anio: anioActual, fecha_inicio: `${anioActual}-03-01`, fecha_fin: `${anioActual}-12-15`, observaciones: '' });
    const [loading, setLoading] = useState(false);

    const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

    const handleSubmit = (e) => {
        e.preventDefault();
        setLoading(true);
        router.post('/ciclos-lectivos', form, { onError: () => setLoading(false) });
    };

    const s = {
        label: { display: 'block', fontSize: '0.8125rem', fontWeight: '600', color: '#374151', marginBottom: '0.375rem' },
        input: { width: '100%', padding: '0.5rem 0.75rem', border: '1.5px solid #d1d5db', borderRadius: '0.5rem', boxSizing: 'border-box', fontSize: '0.875rem' },
        err:   { color: '#dc2626', fontSize: '0.75rem', marginTop: '0.25rem' },
        field: { marginBottom: '1.25rem' },
    };

    return (
        <Layout titulo="Nuevo Ciclo Lectivo" volver="/ciclos-lectivos">
            <div style={{ maxWidth: '560px' }}>
                <div style={{ backgroundColor: 'white', borderRadius: '0.75rem', padding: '2rem', boxShadow: '0 1px 4px rgba(0,0,0,0.08)' }}>
                    <h2 style={{ margin: '0 0 0.375rem', fontSize: '1.125rem', fontWeight: '700', color: '#111827' }}>Nuevo Ciclo Lectivo</h2>
                    <p style={{ margin: '0 0 1.75rem', color: '#6b7280', fontSize: '0.875rem' }}>
                        Solo puede haber un ciclo activo a la vez. Si ya existe uno activo, el nuevo quedara en "Preparacion".
                    </p>

                    <form onSubmit={handleSubmit}>
                        <div style={s.field}>
                            <label style={s.label}>Año *</label>
                            <input type="number" value={form.anio} onChange={e => set('anio', e.target.value)} min={2020} max={2099}
                                style={{ ...s.input, borderColor: errors?.anio ? '#ef4444' : '#d1d5db' }} required />
                            {errors?.anio && <p style={s.err}>{errors.anio}</p>}
                        </div>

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
                                placeholder="Notas sobre este ciclo lectivo..." style={{ ...s.input, resize: 'vertical' }} />
                        </div>

                        {/* Advertencia periodos DGE */}
                        <div style={{ backgroundColor: '#eff6ff', border: '1px solid #bfdbfe', borderRadius: '0.5rem', padding: '0.875rem 1rem', marginBottom: '1.5rem', fontSize: '0.8125rem', color: '#1d4ed8' }}>
                            ℹ️ Al crear el ciclo se habilitaran automaticamente los 7 periodos DGE: 1er a 4to Bimestre, Nota Final, 1ra y 2da Etapa de Acompañamiento. Podras cerrarlos individualmente desde el listado.
                        </div>

                        <div style={{ display: 'flex', gap: '0.75rem' }}>
                            <button type="submit" disabled={loading} style={{ backgroundColor: loading ? '#93c5fd' : '#2563eb', color: 'white', padding: '0.625rem 1.5rem', borderRadius: '0.5rem', border: 'none', cursor: loading ? 'not-allowed' : 'pointer', fontWeight: '600' }}>
                                {loading ? 'Creando...' : 'Crear Ciclo Lectivo'}
                            </button>
                            <Link href="/ciclos-lectivos" style={{ backgroundColor: '#f3f4f6', color: '#374151', padding: '0.625rem 1.5rem', borderRadius: '0.5rem', textDecoration: 'none', fontWeight: '600' }}>Cancelar</Link>
                        </div>
                    </form>
                </div>
            </div>
        </Layout>
    );
}
