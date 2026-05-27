import { useState } from 'react';
import { Link, router, usePage } from '@inertiajs/react';

export default function Create() {
    const { secciones, materias, alumnos } = usePage().props;
    const [formData, setFormData] = useState({
        alumno_id: '',
        materia_id: '',
        seccion_id: '',
        trimestre: '1',
        calificacion: '',
        observaciones: '',
    });
    const [errors, setErrors] = useState({});
    const [loading, setLoading] = useState(false);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
        if (errors[name]) {
            setErrors(prev => ({ ...prev, [name]: '' }));
        }
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        setLoading(true);
        setErrors({});

        router.post('/calificaciones', formData, {
            onError: (errors) => {
                setErrors(errors);
                setLoading(false);
            },
        });
    };

    return (
        <div style={{ minHeight: '100vh', backgroundColor: '#f9fafb' }}>
            <header style={{
                backgroundColor: '#1f2937',
                color: 'white',
                padding: '1.5rem',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
            }}>
                <div>
                    <h1 style={{ fontSize: '1.5rem', fontWeight: 'bold', margin: 0 }}>
                        🎓 Gestión Escolar
                    </h1>
                    <p style={{ margin: '0.5rem 0 0 0', fontSize: '0.875rem', opacity: 0.9 }}>
                        Registrar Calificación
                    </p>
                </div>
                <button
                    onClick={() => router.post('/logout')}
                    style={{
                        backgroundColor: '#ef4444',
                        color: 'white',
                        padding: '0.5rem 1rem',
                        borderRadius: '0.375rem',
                        border: 'none',
                        cursor: 'pointer',
                    }}
                >
                    Cerrar sesión
                </button>
            </header>

            <main style={{ maxWidth: '600px', margin: '0 auto', padding: '2rem' }}>
                <Link
                    href="/calificaciones"
                    style={{
                        color: '#3b82f6',
                        textDecoration: 'none',
                        marginBottom: '1rem',
                        display: 'inline-block',
                    }}
                >
                    ← Volver
                </Link>

                <div style={{
                    backgroundColor: 'white',
                    padding: '2rem',
                    borderRadius: '0.5rem',
                    boxShadow: '0 1px 3px rgba(0, 0, 0, 0.1)',
                }}>
                    <h2 style={{
                        fontSize: '1.875rem',
                        fontWeight: 'bold',
                        marginBottom: '2rem',
                        color: '#1f2937',
                    }}>
                        Nueva Calificación
                    </h2>

                    <form onSubmit={handleSubmit}>
                        <div style={{ marginBottom: '1rem' }}>
                            <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '500', color: '#374151' }}>
                                Alumno *
                            </label>
                            <select
                                name="alumno_id"
                                value={formData.alumno_id}
                                onChange={handleChange}
                                style={{
                                    width: '100%',
                                    padding: '0.5rem',
                                    border: errors.alumno_id ? '1px solid #ef4444' : '1px solid #d1d5db',
                                    borderRadius: '0.375rem',
                                    boxSizing: 'border-box',
                                }}
                                required
                            >
                                <option value="">Seleccionar alumno...</option>
                                {alumnos.map(a => (
                                    <option key={a.id} value={a.id}>
                                        {a.nombre} {a.apellido} ({a.legajo})
                                    </option>
                                ))}
                            </select>
                            {errors.alumno_id && <p style={{ color: '#ef4444', fontSize: '0.875rem', marginTop: '0.25rem' }}>{errors.alumno_id}</p>}
                        </div>

                        <div style={{ marginBottom: '1rem' }}>
                            <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '500', color: '#374151' }}>
                                Materia *
                            </label>
                            <select
                                name="materia_id"
                                value={formData.materia_id}
                                onChange={handleChange}
                                style={{
                                    width: '100%',
                                    padding: '0.5rem',
                                    border: errors.materia_id ? '1px solid #ef4444' : '1px solid #d1d5db',
                                    borderRadius: '0.375rem',
                                    boxSizing: 'border-box',
                                }}
                                required
                            >
                                <option value="">Seleccionar materia...</option>
                                {materias.map(m => (
                                    <option key={m.id} value={m.id}>
                                        {m.nombre}
                                    </option>
                                ))}
                            </select>
                            {errors.materia_id && <p style={{ color: '#ef4444', fontSize: '0.875rem', marginTop: '0.25rem' }}>{errors.materia_id}</p>}
                        </div>

                        <div style={{ marginBottom: '1rem' }}>
                            <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '500', color: '#374151' }}>
                                Sección *
                            </label>
                            <select
                                name="seccion_id"
                                value={formData.seccion_id}
                                onChange={handleChange}
                                style={{
                                    width: '100%',
                                    padding: '0.5rem',
                                    border: errors.seccion_id ? '1px solid #ef4444' : '1px solid #d1d5db',
                                    borderRadius: '0.375rem',
                                    boxSizing: 'border-box',
                                }}
                                required
                            >
                                <option value="">Seleccionar sección...</option>
                                {secciones.map(s => (
                                    <option key={s.id} value={s.id}>
                                        {s.ciclo_lectivo.anio} - Grado {s.grado} División {s.division.toUpperCase()} ({s.turno})
                                    </option>
                                ))}
                            </select>
                            {errors.seccion_id && <p style={{ color: '#ef4444', fontSize: '0.875rem', marginTop: '0.25rem' }}>{errors.seccion_id}</p>}
                        </div>

                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1rem' }}>
                            <div>
                                <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '500', color: '#374151' }}>
                                    Trimestre *
                                </label>
                                <select
                                    name="trimestre"
                                    value={formData.trimestre}
                                    onChange={handleChange}
                                    style={{
                                        width: '100%',
                                        padding: '0.5rem',
                                        border: '1px solid #d1d5db',
                                        borderRadius: '0.375rem',
                                        boxSizing: 'border-box',
                                    }}
                                    required
                                >
                                    <option value="1">Trimestre 1</option>
                                    <option value="2">Trimestre 2</option>
                                    <option value="3">Trimestre 3</option>
                                </select>
                            </div>

                            <div>
                                <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '500', color: '#374151' }}>
                                    Calificación (0-10) *
                                </label>
                                <input
                                    type="number"
                                    name="calificacion"
                                    value={formData.calificacion}
                                    onChange={handleChange}
                                    min="0"
                                    max="10"
                                    step="0.1"
                                    placeholder="8.5"
                                    style={{
                                        width: '100%',
                                        padding: '0.5rem',
                                        border: errors.calificacion ? '1px solid #ef4444' : '1px solid #d1d5db',
                                        borderRadius: '0.375rem',
                                        boxSizing: 'border-box',
                                    }}
                                    required
                                />
                                {errors.calificacion && <p style={{ color: '#ef4444', fontSize: '0.875rem', marginTop: '0.25rem' }}>{errors.calificacion}</p>}
                            </div>
                        </div>

                        <div style={{ marginBottom: '2rem' }}>
                            <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '500', color: '#374151' }}>
                                Observaciones
                            </label>
                            <textarea
                                name="observaciones"
                                value={formData.observaciones}
                                onChange={handleChange}
                                placeholder="Comentarios adicionales..."
                                style={{
                                    width: '100%',
                                    padding: '0.5rem',
                                    border: '1px solid #d1d5db',
                                    borderRadius: '0.375rem',
                                    boxSizing: 'border-box',
                                    minHeight: '80px',
                                    fontFamily: 'inherit',
                                }}
                            />
                        </div>

                        <div style={{ display: 'flex', gap: '1rem' }}>
                            <button
                                type="submit"
                                disabled={loading}
                                style={{
                                    backgroundColor: loading ? '#9ca3af' : '#3b82f6',
                                    color: 'white',
                                    padding: '0.5rem 1.5rem',
                                    borderRadius: '0.375rem',
                                    border: 'none',
                                    cursor: loading ? 'not-allowed' : 'pointer',
                                    fontWeight: '500',
                                }}
                            >
                                {loading ? 'Guardando...' : 'Guardar Calificación'}
                            </button>
                            <Link
                                href="/calificaciones"
                                style={{
                                    backgroundColor: '#6b7280',
                                    color: 'white',
                                    padding: '0.5rem 1.5rem',
                                    borderRadius: '0.375rem',
                                    textDecoration: 'none',
                                    fontWeight: '500',
                                    display: 'inline-block',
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