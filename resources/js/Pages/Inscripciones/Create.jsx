import { Link, router, usePage } from '@inertiajs/react';
import { useState } from 'react';

export default function Create() {
    const { alumnos, secciones, errors } = usePage().props;
    const seccionInicial = new URLSearchParams(window.location.search).get('seccion_id') || '';
    const [form, setForm] = useState({ alumno_id: '', seccion_id: seccionInicial, fecha_inscripcion: new Date().toISOString().split('T')[0], observaciones: '' });
    const [enviando, setEnviando] = useState(false);

    const handleChange = e => setForm({ ...form, [e.target.name]: e.target.value });
    const handleSubmit = () => {
        setEnviando(true);
        router.post('/inscripciones', form, { onFinish: () => setEnviando(false) });
    };

    const inputStyle = { width: '100%', padding: '0.625rem', border: '1px solid #d1d5db', borderRadius: '0.375rem', fontSize: '0.875rem', boxSizing: 'border-box' };
    const labelStyle = { display: 'block', marginBottom: '0.375rem', fontWeight: '500', color: '#374151', fontSize: '0.875rem' };
    const errorStyle = { color: '#dc2626', fontSize: '0.75rem', marginTop: '0.25rem' };

    // Sección seleccionada para mostrar info
    const seccionInfo = secciones.find(s => s.id === parseInt(form.seccion_id));

    return (
        <div style={{ minHeight: '100vh', backgroundColor: '#f9fafb' }}>
            <header style={{ backgroundColor: '#1f2937', color: 'white', padding: '1.5rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                    <h1 style={{ fontSize: '1.5rem', fontWeight: 'bold', margin: 0 }}>🎓 Gestión Escolar</h1>
                    <p style={{ margin: '0.5rem 0 0 0', fontSize: '0.875rem', opacity: 0.9 }}>Nueva Inscripción</p>
                </div>
                <button onClick={() => router.post('/logout')} style={{ backgroundColor: '#ef4444', color: 'white', padding: '0.5rem 1rem', borderRadius: '0.375rem', border: 'none', cursor: 'pointer' }}>Cerrar sesión</button>
            </header>

            <main style={{ maxWidth: '640px', margin: '0 auto', padding: '2rem' }}>
                <Link href="/inscripciones" style={{ color: '#2563eb', textDecoration: 'none', display: 'inline-block', marginBottom: '1.5rem' }}>← Volver a Inscripciones</Link>

                <div style={{ backgroundColor: 'white', padding: '2rem', borderRadius: '0.5rem', boxShadow: '0 1px 3px rgba(0,0,0,0.1)' }}>
                    <h2 style={{ fontSize: '1.25rem', fontWeight: 'bold', color: '#1f2937', marginBottom: '1.5rem', marginTop: 0 }}>Inscribir Alumno a Sección</h2>

                    <div style={{ display: 'grid', gap: '1.25rem' }}>
                        <div>
                            <label style={labelStyle}>Alumno *</label>
                            <select name="alumno_id" value={form.alumno_id} onChange={handleChange} style={inputStyle}>
                                <option value="">— Seleccionar alumno —</option>
                                {alumnos.map(a => <option key={a.id} value={a.id}>{a.apellido}, {a.nombre} ({a.legajo})</option>)}
                            </select>
                            {errors?.alumno_id && <p style={errorStyle}>{errors.alumno_id}</p>}
                        </div>

                        <div>
                            <label style={labelStyle}>Sección *</label>
                            <select name="seccion_id" value={form.seccion_id} onChange={handleChange} style={inputStyle}>
                                <option value="">— Seleccionar sección —</option>
                                {secciones.map(s => (
                                    <option key={s.id} value={s.id}>
                                        {s.grado}° Grado {s.division} — Turno {s.turno} ({s.ciclo_lectivo?.anio})
                                    </option>
                                ))}
                            </select>
                            {errors?.seccion_id && <p style={errorStyle}>{errors.seccion_id}</p>}
                        </div>

                        {seccionInfo && (
                            <div style={{ backgroundColor: '#eff6ff', border: '1px solid #bfdbfe', borderRadius: '0.375rem', padding: '0.875rem' }}>
                                <p style={{ margin: '0 0 0.25rem', fontSize: '0.75rem', fontWeight: '700', color: '#1e40af', textTransform: 'uppercase' }}>Datos de la sección</p>
                                <p style={{ margin: 0, fontSize: '0.875rem', color: '#1e40af' }}>
                                    {seccionInfo.grado}° Grado {seccionInfo.division} — Turno {seccionInfo.turno} — Capacidad: {seccionInfo.capacidad} alumnos
                                </p>
                            </div>
                        )}

                        <div>
                            <label style={labelStyle}>Fecha de inscripción *</label>
                            <input type="date" name="fecha_inscripcion" value={form.fecha_inscripcion} onChange={handleChange} style={inputStyle} />
                        </div>

                        <div>
                            <label style={labelStyle}>Observaciones</label>
                            <textarea name="observaciones" value={form.observaciones} onChange={handleChange} rows={3}
                                placeholder="Opcional..." style={{ ...inputStyle, resize: 'vertical' }} />
                        </div>

                        <div style={{ display: 'flex', gap: '1rem', justifyContent: 'flex-end' }}>
                            <Link href="/inscripciones" style={{ padding: '0.625rem 1.25rem', border: '1px solid #d1d5db', borderRadius: '0.375rem', color: '#374151', textDecoration: 'none', fontWeight: '500' }}>Cancelar</Link>
                            <button onClick={handleSubmit} disabled={enviando}
                                style={{ backgroundColor: enviando ? '#93c5fd' : '#2563eb', color: 'white', padding: '0.625rem 1.5rem', borderRadius: '0.375rem', border: 'none', cursor: enviando ? 'not-allowed' : 'pointer', fontWeight: '500' }}>
                                {enviando ? 'Guardando...' : 'Inscribir Alumno'}
                            </button>
                        </div>
                    </div>
                </div>
            </main>
        </div>
    );
}