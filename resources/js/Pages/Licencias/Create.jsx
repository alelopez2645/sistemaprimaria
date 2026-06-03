import { Link, router, usePage } from '@inertiajs/react';
import { useState } from 'react';

export default function Create() {
    const { personal } = usePage().props;
    const { errors } = usePage().props;

    const [form, setForm] = useState({
        personal_id: '',
        tipo: 'con_goce',
        fecha_inicio: '',
        fecha_fin: '',
        motivo: '',
        adjunto: null,
    });
    const [enviando, setEnviando] = useState(false);

    const handleChange = (e) => {
        setForm({ ...form, [e.target.name]: e.target.value });
    };

    const handleSubmit = () => {
        setEnviando(true);
        const data = new FormData();
        Object.entries(form).forEach(([k, v]) => { if (v !== null) data.append(k, v); });
        router.post('/licencias', data, {
            onFinish: () => setEnviando(false),
            forceFormData: true,
        });
    };

    const inputStyle = { width: '100%', padding: '0.625rem', border: '1px solid #d1d5db', borderRadius: '0.375rem', fontSize: '0.875rem', boxSizing: 'border-box' };
    const labelStyle = { display: 'block', marginBottom: '0.375rem', fontWeight: '500', color: '#374151', fontSize: '0.875rem' };
    const errorStyle = { color: '#dc2626', fontSize: '0.75rem', marginTop: '0.25rem' };

    return (
        <div style={{ minHeight: '100vh', backgroundColor: '#f9fafb' }}>
            <header style={{ backgroundColor: '#1f2937', color: 'white', padding: '1.5rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                    <h1 style={{ fontSize: '1.5rem', fontWeight: 'bold', margin: 0 }}>🎓 Gestión Escolar</h1>
                    <p style={{ margin: '0.5rem 0 0 0', fontSize: '0.875rem', opacity: 0.9 }}>Nueva Licencia</p>
                </div>
                <button onClick={() => router.post('/logout')} style={{ backgroundColor: '#ef4444', color: 'white', padding: '0.5rem 1rem', borderRadius: '0.375rem', border: 'none', cursor: 'pointer' }}>
                    Cerrar sesión
                </button>
            </header>

            <main style={{ maxWidth: '700px', margin: '0 auto', padding: '2rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '1.5rem' }}>
                    <Link href="/licencias" style={{ color: '#2563eb', textDecoration: 'none' }}>← Volver a Licencias</Link>
                </div>

                <div style={{ backgroundColor: 'white', padding: '2rem', borderRadius: '0.5rem', boxShadow: '0 1px 3px rgba(0,0,0,0.1)' }}>
                    <h2 style={{ fontSize: '1.25rem', fontWeight: 'bold', color: '#1f2937', marginBottom: '1.5rem', marginTop: 0 }}>Solicitar Licencia</h2>

                    <div style={{ display: 'grid', gap: '1.25rem' }}>
                        <div>
                            <label style={labelStyle}>Personal *</label>
                            <select name="personal_id" value={form.personal_id} onChange={handleChange} style={inputStyle}>
                                <option value="">— Seleccionar personal —</option>
                                {personal.map(p => (
                                    <option key={p.id} value={p.id}>{p.apellido}, {p.nombre} ({p.legajo})</option>
                                ))}
                            </select>
                            {errors.personal_id && <p style={errorStyle}>{errors.personal_id}</p>}
                        </div>

                        <div>
                            <label style={labelStyle}>Tipo de licencia *</label>
                            <select name="tipo" value={form.tipo} onChange={handleChange} style={inputStyle}>
                                <option value="con_goce">Con goce de sueldo</option>
                                <option value="sin_goce">Sin goce de sueldo</option>
                                <option value="articulo_medico">Artículo médico</option>
                            </select>
                            {errors.tipo && <p style={errorStyle}>{errors.tipo}</p>}
                        </div>

                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                            <div>
                                <label style={labelStyle}>Fecha inicio *</label>
                                <input type="date" name="fecha_inicio" value={form.fecha_inicio} onChange={handleChange} style={inputStyle} />
                                {errors.fecha_inicio && <p style={errorStyle}>{errors.fecha_inicio}</p>}
                            </div>
                            <div>
                                <label style={labelStyle}>Fecha fin *</label>
                                <input type="date" name="fecha_fin" value={form.fecha_fin} onChange={handleChange} style={inputStyle} />
                                {errors.fecha_fin && <p style={errorStyle}>{errors.fecha_fin}</p>}
                            </div>
                        </div>

                        <div>
                            <label style={labelStyle}>Motivo *</label>
                            <textarea name="motivo" value={form.motivo} onChange={handleChange} rows={4}
                                placeholder="Describa el motivo de la licencia..."
                                style={{ ...inputStyle, resize: 'vertical' }} />
                            {errors.motivo && <p style={errorStyle}>{errors.motivo}</p>}
                        </div>

                        <div>
                            <label style={labelStyle}>Adjunto (certificado médico, etc.) — PDF, JPG, PNG hasta 5 MB</label>
                            <input type="file" accept=".pdf,.jpg,.jpeg,.png"
                                onChange={e => setForm({ ...form, adjunto: e.target.files[0] })}
                                style={{ ...inputStyle, padding: '0.375rem' }} />
                            {errors.adjunto && <p style={errorStyle}>{errors.adjunto}</p>}
                        </div>

                        <div style={{ display: 'flex', gap: '1rem', justifyContent: 'flex-end', marginTop: '0.5rem' }}>
                            <Link href="/licencias" style={{ padding: '0.625rem 1.25rem', border: '1px solid #d1d5db', borderRadius: '0.375rem', color: '#374151', textDecoration: 'none', fontWeight: '500' }}>
                                Cancelar
                            </Link>
                            <button onClick={handleSubmit} disabled={enviando}
                                style={{ backgroundColor: enviando ? '#93c5fd' : '#2563eb', color: 'white', padding: '0.625rem 1.5rem', borderRadius: '0.375rem', border: 'none', cursor: enviando ? 'not-allowed' : 'pointer', fontWeight: '500' }}>
                                {enviando ? 'Guardando...' : 'Solicitar Licencia'}
                            </button>
                        </div>
                    </div>
                </div>
            </main>
        </div>
    );
}
