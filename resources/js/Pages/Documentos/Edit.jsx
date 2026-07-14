import { Link, router, usePage } from '@inertiajs/react';
import { useState } from 'react';
import Layout from '../../Components/Layout';

export default function Edit() {
    const { documento, errors } = usePage().props;
    const [form, setForm] = useState({ titulo: documento.titulo, descripcion: documento.descripcion || '', fecha_documento: documento.fecha_documento, estado: documento.estado, archivo: null });
    const [enviando, setEnviando] = useState(false);

    const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

    const handleSubmit = (e) => {
        e.preventDefault();
        setEnviando(true);
        const data = new FormData();
        Object.entries(form).forEach(([k, v]) => { if (v !== null) data.append(k, v); });
        data.append('_method', 'PUT');
        router.post(`/documentos/${documento.id}`, data, { onFinish: () => setEnviando(false), forceFormData: true });
    };

    const s = {
        label: { display: 'block', fontSize: '0.8125rem', fontWeight: '600', color: '#374151', marginBottom: '0.375rem' },
        input: { width: '100%', padding: '0.5rem 0.75rem', border: '1.5px solid #d1d5db', borderRadius: '0.5rem', boxSizing: 'border-box', fontSize: '0.875rem' },
        err:   { color: '#dc2626', fontSize: '0.75rem', marginTop: '0.2rem' },
        field: { marginBottom: '1rem' },
    };

    return (
        <Layout titulo="Editar Documento" volver={`/documentos/${documento.id}`}>
            <div style={{ maxWidth: '680px' }}>
                <div style={{ backgroundColor: 'white', borderRadius: '0.75rem', padding: '2rem', boxShadow: '0 1px 4px rgba(0,0,0,0.08)' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1.5rem' }}>
                        <h2 style={{ margin: 0, fontSize: '1.125rem', fontWeight: '700', color: '#111827' }}>Editar Documento</h2>
                        <code style={{ fontSize: '0.75rem', backgroundColor: '#f3f4f6', padding: '0.125rem 0.5rem', borderRadius: '0.25rem' }}>{documento.numero}</code>
                    </div>

                    <form onSubmit={handleSubmit}>
                        <div style={s.field}>
                            <label style={s.label}>Título *</label>
                            <input type="text" name="titulo" value={form.titulo} onChange={handleChange} style={{ ...s.input, borderColor: errors?.titulo ? '#ef4444' : '#d1d5db' }} required />
                            {errors?.titulo && <p style={s.err}>{errors.titulo}</p>}
                        </div>

                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0 1rem' }}>
                            <div style={s.field}>
                                <label style={s.label}>Fecha del documento *</label>
                                <input type="date" name="fecha_documento" value={form.fecha_documento} onChange={handleChange} style={s.input} required />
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
                            <textarea name="descripcion" value={form.descripcion} onChange={handleChange} rows={4} style={{ ...s.input, resize: 'vertical' }} />
                        </div>

                        <div style={s.field}>
                            <label style={s.label}>Reemplazar archivo adjunto (opcional)</label>
                            {documento.archivo_url && (
                                <p style={{ fontSize: '0.8125rem', color: '#6b7280', margin: '0 0 0.5rem' }}>
                                    Archivo actual: <a href={`/documentos/${documento.id}/descargar`} style={{ color: '#2563eb' }}>📎 Descargar archivo</a>
                                </p>
                            )}
                            <input type="file" accept=".pdf,.doc,.docx" onChange={e => setForm({ ...form, archivo: e.target.files[0] || null })} style={s.input} />
                            {errors?.archivo && <p style={s.err}>{errors.archivo}</p>}
                        </div>

                        <div style={{ display: 'flex', gap: '0.75rem', marginTop: '1.5rem' }}>
                            <button type="submit" disabled={enviando} style={{ backgroundColor: enviando ? '#6ee7b7' : '#16a34a', color: 'white', padding: '0.625rem 1.5rem', borderRadius: '0.5rem', border: 'none', cursor: enviando ? 'not-allowed' : 'pointer', fontWeight: '600' }}>
                                {enviando ? 'Guardando...' : 'Guardar Cambios'}
                            </button>
                            <Link href={`/documentos/${documento.id}`} style={{ backgroundColor: '#f3f4f6', color: '#374151', padding: '0.625rem 1.5rem', borderRadius: '0.5rem', textDecoration: 'none', fontWeight: '600' }}>Cancelar</Link>
                        </div>
                    </form>
                </div>
            </div>
        </Layout>
    );
}
