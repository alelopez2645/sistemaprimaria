import { useState } from 'react';
import { Link, router, usePage } from '@inertiajs/react';

export default function Edit() {
    const { boletin, calificaciones } = usePage().props;
    const [formData, setFormData] = useState({
        observaciones_generales: boletin.observaciones_generales || '',
        conducta: boletin.conducta || '',
        observaciones_conducta: boletin.observaciones_conducta || '',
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

        router.put(`/boletines/${boletin.id}`, formData, {
            onError: (errors) => {
                setErrors(errors);
                setLoading(false);
            },
        });
    };

    const obtenerColorCalificacion = (cal) => {
        if (cal >= 9) return '#10b981';
        if (cal >= 8) return '#3b82f6';
        if (cal >= 7) return '#f59e0b';
        if (cal >= 6) return '#ef4444';
        return '#7f1d1d';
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
                        Editar Boletín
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

            <main style={{ maxWidth: '900px', margin: '0 auto', padding: '2rem' }}>
                <Link
                    href="/boletines"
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
                        Editar Boletín
                    </h2>
                    <p style={{ color: '#6b7280', marginBottom: '2rem' }}>
                        {boletin.alumno.nombre} {boletin.alumno.apellido} - Trimestre {boletin.trimestre}
                    </p>

                    {/* Resumen de Calificaciones */}
                    <div style={{
                        backgroundColor: '#f9fafb',
                        padding: '1.5rem',
                        borderRadius: '0.375rem',
                        marginBottom: '2rem',
                    }}>
                        <h3 style={{ fontSize: '1rem', fontWeight: 'bold', marginBottom: '1rem', color: '#1f2937' }}>
                            Resumen de Calificaciones
                        </h3>
                        <div style={{
                            display: 'grid',
                            gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
                            gap: '1rem',
                        }}>
                            {calificaciones.map((cal, idx) => (
                                <div key={idx} style={{
                                    backgroundColor: 'white',
                                    padding: '1rem',
                                    borderRadius: '0.375rem',
                                    border: '1px solid #e5e7eb',
                                }}>
                                    <p style={{ color: '#6b7280', fontSize: '0.875rem', margin: '0 0 0.5rem 0', fontWeight: '500' }}>
                                        {cal.materia.nombre}
                                    </p>
                                    <span style={{
                                        backgroundColor: obtenerColorCalificacion(cal.calificacion),
                                        color: 'white',
                                        padding: '0.4rem 0.8rem',
                                        borderRadius: '0.375rem',
                                        fontWeight: 'bold',
                                        fontSize: '1rem',
                                    }}>
                                        {cal.calificacion.toFixed(1)}
                                    </span>
                                </div>
                            ))}
                        </div>
                    </div>

                    <form onSubmit={handleSubmit}>
                        {/* Conducta */}
                        <div style={{ marginBottom: '1.5rem' }}>
                            <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '500', color: '#374151' }}>
                                Conducta
                            </label>
                            <select
                                name="conducta"
                                value={formData.conducta}
                                onChange={handleChange}
                                style={{
                                    width: '100%',
                                    padding: '0.5rem',
                                    border: '1px solid #d1d5db',
                                    borderRadius: '0.375rem',
                                    boxSizing: 'border-box',
                                }}
                            >
                                <option value="">Seleccionar...</option>
                                <option value="excelente">Excelente</option>
                                <option value="muy_buena">Muy Buena</option>
                                <option value="buena">Buena</option>
                                <option value="regular">Regular</option>
                                <option value="deficiente">Deficiente</option>
                            </select>
                        </div>

                        {/* Observaciones Generales */}
                        <div style={{ marginBottom: '1.5rem' }}>
                            <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '500', color: '#374151' }}>
                                Observaciones Generales
                            </label>
                            <textarea
                                name="observaciones_generales"
                                value={formData.observaciones_generales}
                                onChange={handleChange}
                                placeholder="Comentarios generales sobre el desempeño del alumno..."
                                style={{
                                    width: '100%',
                                    padding: '0.5rem',
                                    border: '1px solid #d1d5db',
                                    borderRadius: '0.375rem',
                                    boxSizing: 'border-box',
                                    minHeight: '100px',
                                    fontFamily: 'inherit',
                                }}
                            />
                        </div>

                        {/* Observaciones de Conducta */}
                        <div style={{ marginBottom: '2rem' }}>
                            <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '500', color: '#374151' }}>
                                Observaciones de Conducta
                            </label>
                            <textarea
                                name="observaciones_conducta"
                                value={formData.observaciones_conducta}
                                onChange={handleChange}
                                placeholder="Comentarios sobre la conducta y comportamiento..."
                                style={{
                                    width: '100%',
                                    padding: '0.5rem',
                                    border: '1px solid #d1d5db',
                                    borderRadius: '0.375rem',
                                    boxSizing: 'border-box',
                                    minHeight: '100px',
                                    fontFamily: 'inherit',
                                }}
                            />
                        </div>

                        {/* Botones */}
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
                                href="/boletines"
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