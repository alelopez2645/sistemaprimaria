import { useState } from 'react';
import { Link, router, usePage } from '@inertiajs/react';

export default function Create() {
    const { secciones } = usePage().props;
    const [formData, setFormData] = useState({
        seccion_id: '',
        trimestre: '1',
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

        router.post('/boletines', formData, {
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
                        Generar Boletines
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
                        marginBottom: '1rem',
                        color: '#1f2937',
                    }}>
                        Generar Boletines
                    </h2>
                    <p style={{ color: '#6b7280', marginBottom: '2rem' }}>
                        Selecciona una sección y un trimestre para generar automáticamente los boletines de todos los alumnos.
                    </p>

                    <form onSubmit={handleSubmit}>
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

                        <div style={{ marginBottom: '2rem' }}>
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

                        <div style={{
                            backgroundColor: '#ede9fe',
                            padding: '1rem',
                            borderRadius: '0.375rem',
                            marginBottom: '2rem',
                            border: '1px solid #ddd6fe',
                            color: '#5b21b6',
                        }}>
                            <p style={{ margin: 0, fontSize: '0.875rem' }}>
                                ℹ️ Se generarán boletines automáticamente para todos los alumnos activos inscritos en la sección seleccionada, calculando sus promedios de las calificaciones registradas.
                            </p>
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
                                {loading ? 'Generando...' : 'Generar Boletines'}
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