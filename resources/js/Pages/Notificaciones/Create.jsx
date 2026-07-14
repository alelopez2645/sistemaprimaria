import { Link, router, usePage } from '@inertiajs/react';
import { useRef, useState } from 'react';

export default function Create() {
    const { usuarios, puedeEnviarATodos, errors } = usePage().props;

    const [form, setForm] = useState({ receptor_id: '', titulo: '', mensaje: '', tipo: 'informacion' });
    const [documento, setDocumento] = useState(null);
    const [enviando, setEnviando] = useState(false);
    const inputArchivoRef = useRef(null);

    const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

    const handleSubmit = () => {
        setEnviando(true);
        const datos = { ...form };
        if (documento) datos.documento = documento;
        router.post('/notificaciones', datos, { forceFormData: true, onFinish: () => setEnviando(false) });
    };

    const inputStyle = { width: '100%', padding: '0.625rem', border: '1px solid #d1d5db', borderRadius: '0.375rem', fontSize: '0.875rem', boxSizing: 'border-box' };
    const labelStyle = { display: 'block', marginBottom: '0.375rem', fontWeight: '500', color: '#374151', fontSize: '0.875rem' };
    const errorStyle = { color: '#dc2626', fontSize: '0.75rem', marginTop: '0.25rem' };

    const tipoInfo = {
        informacion: { color: '#1e40af', bg: '#dbeafe', desc: 'Mensaje informativo general' },
        alerta:      { color: '#92400e', bg: '#fef3c7', desc: 'Requiere atención del destinatario' },
        urgente:     { color: '#991b1b', bg: '#fee2e2', desc: 'Asunto urgente, alta prioridad' },
    };

    return (
        <div style={{ minHeight: '100vh', backgroundColor: '#f9fafb' }}>
            <header style={{ backgroundColor: '#1f2937', color: 'white', padding: '1.5rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                    <h1 style={{ fontSize: '1.5rem', fontWeight: 'bold', margin: 0 }}>🎓 Gestión Escolar</h1>
                    <p style={{ margin: '0.5rem 0 0 0', fontSize: '0.875rem', opacity: 0.9 }}>Nueva Notificación</p>
                </div>
                <button onClick={() => router.post('/logout')} style={{ backgroundColor: '#ef4444', color: 'white', padding: '0.5rem 1rem', borderRadius: '0.375rem', border: 'none', cursor: 'pointer' }}>
                    Cerrar sesión
                </button>
            </header>

            <main style={{ maxWidth: '640px', margin: '0 auto', padding: '2rem' }}>
                <Link href="/notificaciones" style={{ color: '#2563eb', textDecoration: 'none', display: 'inline-block', marginBottom: '1.5rem' }}>← Volver a Notificaciones</Link>

                <div style={{ backgroundColor: 'white', padding: '2rem', borderRadius: '0.5rem', boxShadow: '0 1px 3px rgba(0,0,0,0.1)' }}>
                    <h2 style={{ fontSize: '1.25rem', fontWeight: 'bold', color: '#1f2937', marginBottom: '0.5rem', marginTop: 0 }}>Enviar Notificación Interna</h2>

                    {!puedeEnviarATodos && (
                        <p style={{ backgroundColor: '#fef3c7', color: '#92400e', padding: '0.625rem 0.875rem', borderRadius: '0.375rem', fontSize: '0.8125rem', marginBottom: '1.25rem' }}>
                            Solo podés enviar notificaciones a Dirección o Secretaría.
                        </p>
                    )}

                    <div style={{ display: 'grid', gap: '1.25rem' }}>
                        <div>
                            <label style={labelStyle}>Destinatario *</label>
                            <select name="receptor_id" value={form.receptor_id} onChange={handleChange} style={inputStyle}>
                                <option value="">— Seleccionar usuario —</option>
                                {usuarios.map(u => <option key={u.id} value={u.id}>{u.name}{u.role ? ` (${u.role.nombre})` : ''}</option>)}
                            </select>
                            {errors.receptor_id && <p style={errorStyle}>{errors.receptor_id}</p>}
                        </div>

                        <div>
                            <label style={labelStyle}>Tipo *</label>
                            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '0.75rem' }}>
                                {Object.entries(tipoInfo).map(([tipo, info]) => (
                                    <label key={tipo} style={{
                                        display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '0.75rem',
                                        border: `2px solid ${form.tipo === tipo ? info.color : '#e5e7eb'}`,
                                        borderRadius: '0.5rem', cursor: 'pointer',
                                        backgroundColor: form.tipo === tipo ? info.bg : 'white',
                                        transition: 'all 0.15s',
                                    }}>
                                        <input type="radio" name="tipo" value={tipo} checked={form.tipo === tipo} onChange={handleChange} style={{ display: 'none' }} />
                                        <span style={{ fontSize: '0.875rem', fontWeight: '600', color: form.tipo === tipo ? info.color : '#374151', marginBottom: '0.25rem', textTransform: 'capitalize' }}>{tipo}</span>
                                        <span style={{ fontSize: '0.7rem', color: '#6b7280', textAlign: 'center' }}>{info.desc}</span>
                                    </label>
                                ))}
                            </div>
                        </div>

                        <div>
                            <label style={labelStyle}>Asunto *</label>
                            <input type="text" name="titulo" value={form.titulo} onChange={handleChange} placeholder="Asunto de la notificación" style={inputStyle} />
                            {errors.titulo && <p style={errorStyle}>{errors.titulo}</p>}
                        </div>

                        <div>
                            <label style={labelStyle}>Mensaje *</label>
                            <textarea name="mensaje" value={form.mensaje} onChange={handleChange} rows={5}
                                placeholder="Escribí el mensaje aquí..." style={{ ...inputStyle, resize: 'vertical' }} />
                            {errors.mensaje && <p style={errorStyle}>{errors.mensaje}</p>}
                        </div>

                        <div>
                            <label style={labelStyle}>Adjuntar documentación (opcional)</label>
                            <input ref={inputArchivoRef} type="file" accept=".pdf,.jpg,.jpeg,.png,.webp" onChange={e => setDocumento(e.target.files[0] || null)} style={inputStyle} />
                            <p style={{ margin: '0.25rem 0 0', fontSize: '0.7rem', color: '#9ca3af' }}>PDF, JPG, PNG o WEBP — máximo 10MB.</p>
                            {errors.documento && <p style={errorStyle}>{errors.documento}</p>}
                        </div>

                        <div style={{ display: 'flex', gap: '1rem', justifyContent: 'flex-end' }}>
                            <Link href="/notificaciones" style={{ padding: '0.625rem 1.25rem', border: '1px solid #d1d5db', borderRadius: '0.375rem', color: '#374151', textDecoration: 'none', fontWeight: '500' }}>
                                Cancelar
                            </Link>
                            <button onClick={handleSubmit} disabled={enviando}
                                style={{ backgroundColor: enviando ? '#93c5fd' : '#2563eb', color: 'white', padding: '0.625rem 1.5rem', borderRadius: '0.375rem', border: 'none', cursor: enviando ? 'not-allowed' : 'pointer', fontWeight: '500' }}>
                                {enviando ? 'Enviando...' : '✉️ Enviar Notificación'}
                            </button>
                        </div>
                    </div>
                </div>
            </main>
        </div>
    );
}
