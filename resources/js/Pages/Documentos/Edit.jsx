import { Link, router, usePage } from '@inertiajs/react';
import { useState } from 'react';

export default function Edit() {
    const { documento, errors } = usePage().props;
    const [form, setForm] = useState({ titulo: documento.titulo, descripcion: documento.descripcion || '', fecha_documento: documento.fecha_documento, estado: documento.estado, archivo: null });
    const [enviando, setEnviando] = useState(false);

    const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

    const handleSubmit = () => {
        setEnviando(true);
        const data = new FormData();
        Object.entries(form).forEach(([k, v]) => { if (v !== null) data.append(k, v); });
        data.append('_method', 'PUT');
        router.post(`/documentos/${documento.id}`, data, { onFinish: () => setEnviando(false), forceFormData: true });
    };

    const inputStyle = { width: '100%', padding: '0.625rem', border: '1px solid #d1d5db', borderRadius: '0.375rem', fontSize: '0.875rem', boxSizing: 'border-box' };
    const labelStyle = { display: 'block', marginBottom: '0.375rem', fontWeight: '500', color: '#374151', fontSize: '0.875rem' };
    const errorStyle = { color: '#dc2626', fontSize: '0.75rem', marginTop: '0.25rem' };

    return (
        <div style={{ minHeight: '100vh', backgroundColor: '#f9fafb' }}>
            <header style={{ backgroundColor: '#1f2937', color: 'white', padding: '1.5rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                    <h1 style={{ fontSize: '1.5rem', fontWeight: 'bold', margin: 0 }}>🎓 Gestión Escolar</h1>
                    <p style={{ margin: '0.5rem 0 0 0', fontSize: '0.875rem', opacity: 0.9 }}>Editar Documento</p>
                </div>
                <button onClick={() => router.post('/logout')} style={{ backgroundColor: '#ef4444', color: 'white', padding: '0.5rem 1rem', borderRadius: '0.375rem', border: 'none', cursor: 'pointer' }}>Cerrar sesión</button>
            </header>

            <main style={{ maxWidth: '700px', margin: '0 auto', padding: '2rem' }}>
                <Link href="/documentos" style={{ color: '#2563eb', textDecoration: 'none', display: 'inline-block', marginBottom: '1.5rem' }}>← Volver a Documentos</Link>

                <div style={{ backgroundColor: 'white', padding: '2rem', borderRadius: '0.5rem', boxShadow: '0 1px 3px rgba(0,0,0,0.1)' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1.5rem' }}>
                        <h2 style={{ fontSize: '1.25rem', fontWeight: 'bold', color: '#1f2937', margin: 0 }}>Editar Documento</h2>
                        <span style={{ fontFamily: 'monospace', fontSize: '0.8rem', backgroundColor: '#f3f4f6', padding: '0.25rem 0.75rem', borderRadius: '0.25rem', color: '#374151' }}>{documento.numero}</span>
                    </div>

                    <div style={{ display: 'grid', gap: '1.25rem' }}>
                        <div>
                            <label style={labelStyle}>Título *</label>
                            <input type="text" name="titulo" value={form.titulo} onChange={handleChange} style={inputStyle} />
                            {errors?.titulo && <p style={errorStyle}>{errors.titulo}</p>}
                        </div>

                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                            <div>
                                <label style={labelStyle}>Fecha del documento *</label>
                                <input type="date" name="fecha_documento" value={form.fecha_documento} onChange={handleChange} style={inputStyle} />
                            </div>
                            <div>
                                <label style={labelStyle}>Estado *</label>
                                <select name="estado" value={form.estado} onChange={handleChange} style={inputStyle}>
                                    <option value="borrador">Borrador</option>
                                    <option value="activo">Activo</option>
                                    <option value="archivado">Archivado</option>
                                </select>
                            </div>
                        </div>

                        <div>
                            <label style={labelStyle}>Descripción</label>
                            <textarea name="descripcion" value={form.descripcion} onChange={handleChange} rows={4} style={{ ...inputStyle, resize: 'vertical' }} />
                        </div>

                        <div>
                            <label style={labelStyle}>Reemplazar archivo adjunto (opcional)</label>
                            {documento.archivo_url && (
                                <p style={{ fontSize: '0.8rem', color: '#6b7280', marginBottom: '0.5rem' }}>
                                    Archivo actual: <a href={`/storage/${documento.archivo_url}`} target="_blank" rel="noreferrer" style={{ color: '#2563eb' }}>📎 Ver archivo</a>
                                </p>
                            )}
                            <input type="file" accept=".pdf,.doc,.docx" onChange={e => setForm({ ...form, archivo: e.target.files[0] })}
                                style={{ ...inputStyle, padding: '0.375rem' }} />
                        </div>

                        <div style={{ display: 'flex', gap: '1rem', justifyContent: 'flex-end' }}>
                            <Link href="/documentos" style={{ padding: '0.625rem 1.25rem', border: '1px solid #d1d5db', borderRadius: '0.375rem', color: '#374151', textDecoration: 'none', fontWeight: '500' }}>Cancelar</Link>
                            <button onClick={handleSubmit} disabled={enviando}
                                style={{ backgroundColor: enviando ? '#93c5fd' : '#2563eb', color: 'white', padding: '0.625rem 1.5rem', borderRadius: '0.375rem', border: 'none', cursor: enviando ? 'not-allowed' : 'pointer', fontWeight: '500' }}>
                                {enviando ? 'Guardando...' : 'Guardar Cambios'}
                            </button>
                        </div>
                    </div>
                </div>
            </main>
        </div>
    );
}
