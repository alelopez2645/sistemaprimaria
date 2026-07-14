import { Link, router, usePage } from '@inertiajs/react';
import { useState } from 'react';
import Layout from '../../Components/Layout';

export default function Create() {
    const { errors } = usePage().props;
    const [form, setForm] = useState({ titulo: '', tipo: 'nota', descripcion: '', fecha_documento: new Date().toISOString().split('T')[0], estado: 'activo', archivo: null });
    const [enviando, setEnviando] = useState(false);

    const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

    const handleSubmit = (e) => {
        e.preventDefault();
        setEnviando(true);
        const data = new FormData();
        Object.entries(form).forEach(([k, v]) => { if (v !== null) data.append(k, v); });
        router.post('/documentos', data, { onFinish: () => setEnviando(false), forceFormData: true });
    };

    const s = {
        label: { display: 'block', fontSize: '0.8125rem', fontWeight: '600', color: '#374151', marginBottom: '0.375rem' },
        input: { width: '100%', padding: '0.5rem 0.75rem', border: '1.5px solid #d1d5db', borderRadius: '0.5rem', boxSizing: 'border-box', fontSize: '0.875rem' },
        err:   { color: '#dc2626', fontSize: '0.75rem', marginTop: '0.2rem' },
        field: { marginBottom: '1rem' },
    };

    const tipoIconos = { nota: '📄', expediente: '📁', acta: '📋', circular: '📢', resolucion: '⚖️' };

    return (
        <Layout titulo="Nuevo Documento" volver="/documentos">
            <div style={{ maxWidth: '680px' }}>
                <div style={{ backgroundColor: 'white', borderRadius: '0.75rem', padding: '2rem', boxShadow: '0 1px 4px rgba(0,0,0,0.08)' }}>
                    <h2 style={{ margin: '0 0 0.375rem', fontSize: '1.125rem', fontWeight: '700', color: '#111827' }}>Registrar nuevo documento</h2>
                    <p style={{ margin: '0 0 1.5rem', fontSize: '0.8125rem', color: '#6b7280' }}>El número se generará automáticamente según el tipo y el año.</p>

                    <form onSubmit={handleSubmit}>
                        <div style={s.field}>
                            <label style={s.label}>Tipo de documento *</label>
                            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: '0.5rem' }}>
                                {Object.entries(tipoIconos).map(([tipo, icono]) => (
                                    <label key={tipo} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '0.625rem', border: `1.5px solid ${form.tipo === tipo ? '#2563eb' : '#d1d5db'}`, borderRadius: '0.5rem', cursor: 'pointer', backgroundColor: form.tipo === tipo ? '#eff6ff' : 'white' }}>
                                        <input type="radio" name="tipo" value={tipo} checked={form.tipo === tipo} onChange={handleChange} style={{ display: 'none' }} />
                                        <span style={{ fontSize: '1.25rem' }}>{icono}</span>
                                        <span style={{ fontSize: '0.65rem', fontWeight: '600', color: form.tipo === tipo ? '#1e40af' : '#6b7280', marginTop: '0.25rem', textTransform: 'capitalize' }}>{tipo}</span>
                                    </label>
                                ))}
                            </div>
                            {errors?.tipo && <p style={s.err}>{errors.tipo}</p>}
                        </div>

                        <div style={s.field}>
                            <label style={s.label}>Título *</label>
                            <input type="text" name="titulo" value={form.titulo} onChange={handleChange} placeholder="Título del documento" style={{ ...s.input, borderColor: errors?.titulo ? '#ef4444' : '#d1d5db' }} required />
                            {errors?.titulo && <p style={s.err}>{errors.titulo}</p>}
                        </div>

                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0 1rem' }}>
                            <div style={s.field}>
                                <label style={s.label}>Fecha del documento *</label>
                                <input type="date" name="fecha_documento" value={form.fecha_documento} onChange={handleChange} style={s.input} required />
                                {errors?.fecha_documento && <p style={s.err}>{errors.fecha_documento}</p>}
                            </div>
                            <div style={s.field}>
                                <label style={s.label}>Estado *</label>
                                <select name="estado" value={form.estado} onChange={handleChange} style={s.input}>
                                    <option value="borrador">Borrador</option>
                                    <option value="activo">Activo</option>
                                    <option value="archivado">Archivado</option>
                                </select>
                            </div>
                        </div>

                        <div style={s.field}>
                            <label style={s.label}>Descripción</label>
                            <textarea name="descripcion" value={form.descripcion} onChange={handleChange} rows={4}
                                placeholder="Descripción o contenido del documento..." style={{ ...s.input, resize: 'vertical' }} />
                        </div>

                        <div style={s.field}>
                            <label style={s.label}>Archivo adjunto (PDF, DOC, DOCX — hasta 10 MB)</label>
                            <input type="file" accept=".pdf,.doc,.docx" onChange={e => setForm({ ...form, archivo: e.target.files[0] || null })} style={s.input} />
                            {errors?.archivo && <p style={s.err}>{errors.archivo}</p>}
                        </div>

                        <div style={{ display: 'flex', gap: '0.75rem', marginTop: '1.5rem' }}>
                            <button type="submit" disabled={enviando} style={{ backgroundColor: enviando ? '#93c5fd' : '#2563eb', color: 'white', padding: '0.625rem 1.5rem', borderRadius: '0.5rem', border: 'none', cursor: enviando ? 'not-allowed' : 'pointer', fontWeight: '600' }}>
                                {enviando ? 'Guardando...' : 'Crear Documento'}
                            </button>
                            <Link href="/documentos" style={{ backgroundColor: '#f3f4f6', color: '#374151', padding: '0.625rem 1.5rem', borderRadius: '0.5rem', textDecoration: 'none', fontWeight: '600' }}>Cancelar</Link>
                        </div>
                    </form>
                </div>
            </div>
        </Layout>
    );
}
