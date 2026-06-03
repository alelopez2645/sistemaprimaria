import { useState } from 'react';
import { Link, router, usePage } from '@inertiajs/react';

// Escala conceptual según normativa DGE
const ESCALA_CONCEPTUAL = [
    { value: 'MB', label: 'MB — Muy Bueno' },
    { value: 'B',  label: 'B — Bueno' },
    { value: 'R',  label: 'R — Regular' },
    { value: 'I',  label: 'I — Insuficiente' },
];

export default function CalificacionesCreate() {
    const { secciones, materias, alumnos, periodos } = usePage().props;

    const [formData, setFormData] = useState({
        alumno_id:               '',
        materia_id:              '',
        seccion_id:              '',
        periodo:                 'bim1',
        escala:                  'numerica',
        calificacion:            '',
        calificacion_conceptual: '',
        observaciones:           '',
    });
    const [errors,  setErrors]  = useState({});
    const [loading, setLoading] = useState(false);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
        if (errors[name]) setErrors(prev => ({ ...prev, [name]: '' }));
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        setLoading(true);
        setErrors({});

        router.post('/calificaciones', formData, {
            onError: (errs) => { setErrors(errs); setLoading(false); },
        });
    };

    const isConceptual = formData.escala === 'conceptual';

    return (
        <div style={{ minHeight: '100vh', background: '#f8fafc', fontFamily: "'Segoe UI', sans-serif" }}>
            {/* Header */}
            <header style={{
                background: 'linear-gradient(135deg, #1e3a5f 0%, #2563eb 100%)',
                color: 'white',
                padding: '1.5rem 2rem',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
            }}>
                <div>
                    <h1 style={{ fontSize: '1.5rem', fontWeight: 700, margin: 0 }}>🎓 Gestión Escolar</h1>
                    <p style={{ margin: '0.25rem 0 0', fontSize: '0.875rem', opacity: 0.85 }}>
                        Registrar Calificación
                    </p>
                </div>
                <button
                    onClick={() => router.post('/logout')}
                    style={{ background: '#ef4444', color: 'white', padding: '0.5rem 1rem', borderRadius: '0.375rem', border: 'none', cursor: 'pointer' }}
                >
                    Cerrar sesión
                </button>
            </header>

            <main style={{ maxWidth: '640px', margin: '0 auto', padding: '2rem 1.5rem' }}>
                <Link href="/calificaciones" style={{ color: '#3b82f6', textDecoration: 'none', display: 'inline-block', marginBottom: '1.5rem' }}>
                    ← Volver al listado
                </Link>

                <div style={{ background: 'white', borderRadius: '1rem', boxShadow: '0 2px 8px rgba(0,0,0,0.06)', padding: '2rem' }}>
                    <h2 style={{ margin: '0 0 1.5rem', fontSize: '1.25rem', fontWeight: 700, color: '#1e293b' }}>
                        Nueva Calificación
                    </h2>

                    <form onSubmit={handleSubmit}>
                        {/* Alumno */}
                        <Field label="Alumno *" error={errors.alumno_id}>
                            <select name="alumno_id" value={formData.alumno_id} onChange={handleChange} required style={selectStyle}>
                                <option value="">Seleccionar alumno...</option>
                                {alumnos.map(a => (
                                    <option key={a.id} value={a.id}>
                                        {a.apellido}, {a.nombre} ({a.legajo})
                                    </option>
                                ))}
                            </select>
                        </Field>

                        {/* Materia */}
                        <Field label="Materia *" error={errors.materia_id}>
                            <select name="materia_id" value={formData.materia_id} onChange={handleChange} required style={selectStyle}>
                                <option value="">Seleccionar materia...</option>
                                {materias.map(m => (
                                    <option key={m.id} value={m.id}>{m.nombre}</option>
                                ))}
                            </select>
                        </Field>

                        {/* Sección */}
                        <Field label="Sección *" error={errors.seccion_id}>
                            <select name="seccion_id" value={formData.seccion_id} onChange={handleChange} required style={selectStyle}>
                                <option value="">Seleccionar sección...</option>
                                {secciones.map(s => (
                                    <option key={s.id} value={s.id}>
                                        {s.grado}° {s.division} — {s.turno} ({s.ciclo_lectivo?.anio})
                                    </option>
                                ))}
                            </select>
                        </Field>

                        {/* Período */}
                        <Field label="Período *" error={errors.periodo}>
                            <select name="periodo" value={formData.periodo} onChange={handleChange} required style={selectStyle}>
                                {Object.entries(periodos).map(([key, label]) => (
                                    <option key={key} value={key}>{label}</option>
                                ))}
                            </select>
                        </Field>

                        {/* Escala */}
                        <Field label="Escala de calificación *" error={errors.escala}>
                            <div style={{ display: 'flex', gap: '1rem' }}>
                                {['numerica', 'conceptual'].map(esc => (
                                    <label key={esc} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer', fontSize: '0.875rem', color: '#374151' }}>
                                        <input
                                            type="radio"
                                            name="escala"
                                            value={esc}
                                            checked={formData.escala === esc}
                                            onChange={handleChange}
                                        />
                                        {esc === 'numerica' ? 'Numérica (0–10)' : 'Conceptual (MB/B/R/I)'}
                                    </label>
                                ))}
                            </div>
                        </Field>

                        {/* Valor según escala */}
                        {!isConceptual ? (
                            <Field label="Calificación (0–10) *" error={errors.calificacion}>
                                <input
                                    type="number"
                                    name="calificacion"
                                    value={formData.calificacion}
                                    onChange={handleChange}
                                    min="0" max="10" step="0.01"
                                    required
                                    placeholder="Ej: 8.50"
                                    style={inputStyle}
                                />
                            </Field>
                        ) : (
                            <Field label="Calificación conceptual *" error={errors.calificacion_conceptual}>
                                <select
                                    name="calificacion_conceptual"
                                    value={formData.calificacion_conceptual}
                                    onChange={handleChange}
                                    required
                                    style={selectStyle}
                                >
                                    <option value="">Seleccionar...</option>
                                    {ESCALA_CONCEPTUAL.map(op => (
                                        <option key={op.value} value={op.value}>{op.label}</option>
                                    ))}
                                </select>
                            </Field>
                        )}

                        {/* Observaciones */}
                        <Field label="Observaciones" error={errors.observaciones}>
                            <textarea
                                name="observaciones"
                                value={formData.observaciones}
                                onChange={handleChange}
                                rows={3}
                                placeholder="Observaciones opcionales del docente..."
                                style={{ ...inputStyle, resize: 'vertical', minHeight: '80px' }}
                            />
                        </Field>

                        {/* Acciones */}
                        <div style={{ display: 'flex', gap: '0.75rem', marginTop: '1.5rem' }}>
                            <button
                                type="submit"
                                disabled={loading}
                                style={{
                                    flex: 1,
                                    background: loading ? '#93c5fd' : '#2563eb',
                                    color: 'white',
                                    padding: '0.75rem',
                                    borderRadius: '0.5rem',
                                    border: 'none',
                                    cursor: loading ? 'not-allowed' : 'pointer',
                                    fontWeight: 600,
                                    fontSize: '0.9375rem',
                                }}
                            >
                                {loading ? 'Guardando…' : 'Guardar Calificación'}
                            </button>
                            <Link
                                href="/calificaciones"
                                style={{
                                    padding: '0.75rem 1.5rem',
                                    background: '#f1f5f9',
                                    color: '#475569',
                                    borderRadius: '0.5rem',
                                    textDecoration: 'none',
                                    fontWeight: 500,
                                    fontSize: '0.9375rem',
                                    display: 'flex',
                                    alignItems: 'center',
                                }}
                            >
                                Cancelar
                            </Link>
                        </div>
                    </form>
                </div>
            </main>
        </div>
    );
}

// ─── Componente Field ────────────────────────────────────────────────────────
function Field({ label, error, children }) {
    return (
        <div style={{ marginBottom: '1rem' }}>
            <label style={{ display: 'block', marginBottom: '0.375rem', fontWeight: 500, color: '#374151', fontSize: '0.875rem' }}>
                {label}
            </label>
            {children}
            {error && <p style={{ color: '#dc2626', fontSize: '0.8125rem', margin: '0.25rem 0 0' }}>{error}</p>}
        </div>
    );
}

// ─── Estilos ─────────────────────────────────────────────────────────────────
const inputStyle = {
    width: '100%',
    padding: '0.5rem 0.75rem',
    border: '1px solid #d1d5db',
    borderRadius: '0.375rem',
    fontSize: '0.875rem',
    boxSizing: 'border-box',
    outline: 'none',
};

const selectStyle = {
    ...inputStyle,
    background: 'white',
    cursor: 'pointer',
};
