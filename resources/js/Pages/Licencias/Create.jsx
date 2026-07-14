import { Link, router, usePage } from '@inertiajs/react';
import { useState } from 'react';
import Layout from '../../Components/Layout';

export default function Create() {
    const { personal, errors } = usePage().props;
    const [form, setForm] = useState({ personal_id: '', tipo: 'con_goce', fecha_inicio: '', fecha_fin: '', motivo: '', adjunto: null });
    const [enviando, setEnviando] = useState(false);

    const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

    const handleSubmit = () => {
        setEnviando(true);
        const data = new FormData();
        Object.entries(form).forEach(([k, v]) => { if (v !== null) data.append(k, v); });
        router.post('/licencias', data, { onFinish: () => setEnviando(false), forceFormData: true });
    };

    const s = {
        label: { display: 'block', fontSize: '0.8125rem', fontWeight: '600', color: '#374151', marginBottom: '0.375rem' },
        input: { width: '100%', padding: '0.5rem 0.75rem', border: '1.5px solid #d1d5db', borderRadius: '0.5rem', boxSizing: 'border-box', fontSize: '0.875rem' },
        err:   { color: '#dc2626', fontSize: '0.75rem', marginTop: '0.2rem' },
        field: { marginBottom: '1rem' },
    };

    return (
        <Layout titulo="Nueva Licencia" volver="/licencias">
            <div style={{ maxWidth: '620px' }}>
                <div style={{ backgroundColor: 'white', borderRadius: '0.75rem', padding: '2rem', boxShadow: '0 1px 4px rgba(0,0,0,0.08)' }}>
                    <h2 style={{ margin: '0 0 1.5rem', fontSize: '1.125rem', fontWeight: '700', color: '#111827' }}>Solicitar Licencia</h2>

                    <div style={s.field}>
                        <label style={s.label}>Personal *</label>
                        <select value={form.personal_id} onChange={e => set('personal_id', e.target.value)} style={{ ...s.input, borderColor: errors?.personal_id ? '#ef4444' : '#d1d5db' }} required>
                            <option value="">Seleccionar personal...</option>
                            {personal.map(p => <option key={p.id} value={p.id}>{p.apellido}, {p.nombre} ({p.legajo})</option>)}
                        </select>
                        {errors?.personal_id && <p style={s.err}>{errors.personal_id}</p>}
                    </div>

                    <div style={s.field}>
                        <label style={s.label}>Tipo de licencia *</label>
                        <select value={form.tipo} onChange={e => set('tipo', e.target.value)} style={s.input}>
                            <option value="con_goce">Con goce de sueldo</option>
                            <option value="sin_goce">Sin goce de sueldo</option>
                            <option value="articulo_medico">Articulo medico</option>
                        </select>
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                        <div style={s.field}>
                            <label style={s.label}>Fecha inicio *</label>
                            <input type="date" value={form.fecha_inicio} onChange={e => set('fecha_inicio', e.target.value)} style={s.input} />
                            {errors?.fecha_inicio && <p style={s.err}>{errors.fecha_inicio}</p>}
                        </div>
                        <div style={s.field}>
                            <label style={s.label}>Fecha fin *</label>
                            <input type="date" value={form.fecha_fin} onChange={e => set('fecha_fin', e.target.value)} style={s.input} />
                            {errors?.fecha_fin && <p style={s.err}>{errors.fecha_fin}</p>}
                        </div>
                    </div>

                    <div style={s.field}>
                        <label style={s.label}>Motivo *</label>
                        <textarea value={form.motivo} onChange={e => set('motivo', e.target.value)} rows={4} placeholder="Describa el motivo de la licencia..." style={{ ...s.input, resize: 'vertical' }} />
                        {errors?.motivo && <p style={s.err}>{errors.motivo}</p>}
                    </div>

                    <div style={s.field}>
                        <label style={s.label}>Adjunto (PDF, JPG, PNG hasta 5 MB)</label>
                        <input type="file" accept=".pdf,.jpg,.jpeg,.png" onChange={e => set('adjunto', e.target.files[0])} style={{ ...s.input, padding: '0.375rem' }} />
                        {errors?.adjunto && <p style={s.err}>{errors.adjunto}</p>}
                    </div>

                    <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'flex-end', marginTop: '0.5rem' }}>
                        <Link href="/licencias" style={{ backgroundColor: '#f3f4f6', color: '#374151', padding: '0.625rem 1.25rem', borderRadius: '0.5rem', textDecoration: 'none', fontWeight: '600' }}>Cancelar</Link>
                        <button onClick={handleSubmit} disabled={enviando} style={{ backgroundColor: enviando ? '#93c5fd' : '#2563eb', color: 'white', padding: '0.625rem 1.5rem', borderRadius: '0.5rem', border: 'none', cursor: enviando ? 'not-allowed' : 'pointer', fontWeight: '600' }}>
                            {enviando ? 'Guardando...' : 'Solicitar Licencia'}
                        </button>
                    </div>
                </div>
            </div>
        </Layout>
    );
}
