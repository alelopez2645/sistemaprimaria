import { Link, router, usePage } from '@inertiajs/react';
import { useState } from 'react';

export default function Create() {
    const { errors } = usePage().props;
    const [form, setForm] = useState({ titulo: '', tipo: 'nota', descripcion: '', fecha_documento: new Date().toISOString().split('T')[0], estado: 'activo', archivo: null });
    const [enviando, setEnviando] = useState(false);

    const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

    const handleSubmit = () => {
        setEnviando(true);
        const data = new FormData();
        Object.entries(form).forEach(([k, v]) => { if (v !== null) data.append(k, v); });
        router.post('/documentos', data, { onFinish: () => setEnviando(false), forceFormData: true });
    };

    const inputStyle = { width: '100%', padding: '0.625rem', border: '1px solid #d1d5db', borderRadius: '0.375rem', fontSize: '0.875rem', boxSizing: 'border-box' };
    const labelStyle = { display: 'block', marginBottom: '0.375rem', fontWeight: '500', color: '#374151', fontSize: '0.875rem' };
    const errorStyle = { color: '#dc2626', fontSize: '0.75rem', marginTop: '0.25rem' };

    const tipoIconos = { nota: '📄', expediente: '📁', acta: '📋', circular: '📢', resolucion: '⚖️' };

    return (
        <div style={{ minHeight: '100vh', backgroundColor: '#f9fafb' }}>
            <header style={{ backgroundColor: '#1f2937', color: 'white', padding: '1.5rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                    <h1 style={{ fontSize: '1.5rem', fontWeight: 'bold', margin: 0 }}>🎓 Gestión Escolar</h1>
                    <p style={{ margin: '0.5rem 0 0 0', fontSize: '0.875rem', opacity: 0.9 }}>Nuevo Documento</p>
                </div>
                <button onClick={() => router.post('/logout')} style={{ backgroundColor: '#ef4444', color: 'white', padding: '0.5rem 1rem', borderRadius: '0.375rem', border: 'none', cursor: 'pointer' }}>Cerrar sesión</button>
            </header>

            <main style={{ maxWidth: '700px', margin: '0 auto', padding: '2rem' }}>
                <Link href="/documentos" style={{ color: '#2563eb', textDecoration: 'none', display: 'inline-block', marginBottom: '1.5rem' }}>← Volver a Documentos</Link>

                <div style={{ backgroundColor: 'white', padding: '2rem', borderRadius: '0.5rem', boxShadow: '0 1px 3px rgba(0,0,0,0.1)' }}>
                    <h2 style={{ fontSize: '1.25rem', fontWeight: 'bold', color: '#1f2937', marginBottom: '1.5rem', marginTop: 0 }}>Registrar Nuevo Documento</h2>
                    <p style={{ marginTop: '-1rem', marginBottom: '1.5rem', fontSize: '0.8rem', color: '#6b7280' }}>El número se generará automáticamente según el tipo y el año.</p>

                    <div style={{ display: 'grid', gap: '1.25rem' }}>
                        <div>
                            <label style={labelStyle}>Tipo de documento *</label>
                            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: '0.5rem' }}>
                                {Object.entries(tipoIconos).map(([tipo, icono]) => (
                                    <label key={tipo} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '0.625rem', border: `2px solid ${form.tipo === tipo ? '#2563eb' : '#e5e7eb'}`, borderRadius: '0.375rem', cursor: 'pointer', backgroundColor: form.tipo === tipo ? '#eff6ff' : 'white' }}>
                                        <input type="radio" name="tipo" value={tipo} checked={form.tipo === tipo} onChange={handleChange} style={{ display: 'none' }} />
                                        <span style={{ fontSize: '1.25rem' }}>{icono}</span>
                                        <span style={{ fontSize: '0.65rem', fontWeight: '600', color: form.tipo === tipo ? '#1e40af' : '#6b7280', marginTop: '0.25rem', textTransform: 'capitalize' }}>{tipo}</span>
                                    </label>
                                ))}
                            </div>
                            {errors.tipo && <p style={errorStyle}>{errors.tipo}</p>}
                        </div>

                        <div>
                            <label style={labelStyle}>Título *</label>
                            <input type="text" name="titulo" value={form.titulo} onChange={handleChange} placeholder="Título del documento" style={inputStyle} />
                            {errors.titulo && <p style={errorStyle}>{errors.titulo}</p>}
                        </div>

                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                            <div>
                                <label style={labelStyle}>Fecha del documento *</label>
                                <input type="date" name="fecha_documento" value={form.fecha_documento} onChange={handleChange} style={inputStyle} />
                                {errors.fecha_documento && <p style={errorStyle}>{errors.fecha_documento}</p>}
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
                            <textarea name="descripcion" value={form.descripcion} onChange={handleChange} rows={4}
                                placeholder="Descripción o contenido del documento..." style={{ ...inputStyle, resize: 'vertical' }} />
                        </div>

                        <div>
                            <label style={labelStyle}>Archivo adjunto (PDF, DOC, DOCX — hasta 10 MB)</label>
                            <input type="file" accept=".pdf,.doc,.docx" onChange={e => setForm({ ...form, archivo: e.target.files[0] })}
                                style={{ ...inputStyle, padding: '0.375rem' }} />
                        </div>

                        <div style={{ display: 'flex', gap: '1rem', justifyContent: 'flex-end' }}>
                            <Link href="/documentos" style={{ padding: '0.625rem 1.25rem', border: '1px solid #d1d5db', borderRadius: '0.375rem', color: '#374151', textDecoration: 'none', fontWeight: '500' }}>Cancelar</Link>
                            <button onClick={handleSubmit} disabled={enviando}
                                style={{ backgroundColor: enviando ? '#93c5fd' : '#2563eb', color: 'white', padding: '0.625rem 1.5rem', borderRadius: '0.375rem', border: 'none', cursor: enviando ? 'not-allowed' : 'pointer', fontWeight: '500' }}>
                                {enviando ? 'Guardando...' : 'Crear Documento'}
                            </button>
                        </div>
                    </div>
                </div>
            </main>
        </div>
    );
}
