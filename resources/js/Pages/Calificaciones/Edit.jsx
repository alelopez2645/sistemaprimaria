import { useState } from 'react';
import { Link, router, usePage } from '@inertiajs/react';

export default function Edit() {
    const { calificacion, secciones, materias, alumnos } = usePage().props;
    const [formData, setFormData] = useState({
        calificacion: calificacion.calificacion,
        observaciones: calificacion.observaciones || '',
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

        router.put(`/calificaciones/${calificacion.id}`, formData, {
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
                        Editar Calificación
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
                        marginBottom: '0.5rem',
                        color: '#1f2937',
                    }}>
                        Editar Calificación
                    </h2>
                    <p style={{ color: '#6b7280', marginBottom: '2rem' }}>
                        {calificacion.alumno.nombre} {calificacion.alumno.apellido} - {calificacion.materia.nombre}
                    </p>

                    {/* Información de solo lectura */}
                    <div style={{
                        backgroundColor: '#f3f4f6',
                        padding: '1rem',
                        borderRadius: '0.375rem',
                        marginBottom: '2rem',
                    }}>
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                            <div>
                                <p style={{ color: '#6b7280', fontSize: '0.875rem', margin: '0 0 0.25rem 0' }}>Sección</p>
                                <p style={{ color: '#1f2937', margin: 0 }}>
                                    Grado {calificacion.seccion.grado} - División {calificacion.seccion.division.toUpperCase()}
                                </p>
                            </div>
                            <div>
                                <p style={{ color: '#6b7280', fontSize: '0.875rem', margin: '0 0 0.25rem 0' }}>Trimestre</p>
                                <p style={{ color: '#1f2937', margin: 0 }}>
                                    Trimestre {calificacion.trimestre}
                                </p>
                            </div>
                        </div>
                    </div>

                    <form onSubmit={handleSubmit}>
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1rem' }}>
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
                                    backgroundColor: loading ? '#9ca3af' : '#10b981',
                                    color: 'white',
                                    padding: '0.5rem 1.5rem',
                                    borderRadius: '0.375rem',
                                    border: 'none',
                                    cursor: loading ? 'not-allowed' : 'pointer',
                                    fontWeight: '500',
                                }}
                            >
                                {loading ? 'Guardando...' : 'Guardar Cambios'}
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