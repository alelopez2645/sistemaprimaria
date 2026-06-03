import { useState } from 'react';
import { router } from '@inertiajs/react';

export default function TutorLogin() {
    const [formData, setFormData] = useState({
        email: '',
        password: '',
    });
    const [errors, setErrors] = useState({});
    const [loading, setLoading] = useState(false);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: value,
        }));
        if (errors[name]) {
            setErrors(prev => ({
                ...prev,
                [name]: '',
            }));
        }
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        setLoading(true);
        setErrors({});

        router.post('/portal-familias/login', formData, {
            onError: (errors) => {
                setErrors(errors);
                setLoading(false);
            },
        });
    };

    return (
        <div style={{
            minHeight: '100vh',
            backgroundColor: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '1rem',
            backgroundImage: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
        }}>
            <div style={{
                backgroundColor: 'white',
                padding: '3rem',
                borderRadius: '0.75rem',
                boxShadow: '0 20px 25px rgba(0, 0, 0, 0.1)',
                maxWidth: '400px',
                width: '100%',
            }}>
                {/* Logo/Título */}
                <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
                    <h1 style={{
                        fontSize: '2rem',
                        fontWeight: 'bold',
                        color: '#667eea',
                        margin: '0 0 0.5rem 0',
                    }}>
                        👨‍👩‍👧
                    </h1>
                    <h2 style={{
                        fontSize: '1.5rem',
                        fontWeight: 'bold',
                        color: '#1f2937',
                        margin: '0 0 0.25rem 0',
                    }}>
                        Portal de Familias
                    </h2>
                    <p style={{
                        color: '#6b7280',
                        margin: 0,
                        fontSize: '0.875rem',
                    }}>
                        Consulta el desempeño de tus hijos
                    </p>
                </div>

                <form onSubmit={handleSubmit}>
                    {/* Email */}
                    <div style={{ marginBottom: '1.5rem' }}>
                        <label style={{
                            display: 'block',
                            marginBottom: '0.5rem',
                            fontWeight: '500',
                            color: '#374151',
                        }}>
                            Email
                        </label>
                        <input
                            type="email"
                            name="email"
                            value={formData.email}
                            onChange={handleChange}
                            placeholder="tu@email.com"
                            style={{
                                width: '100%',
                                padding: '0.75rem',
                                border: errors.email ? '2px solid #ef4444' : '1px solid #d1d5db',
                                borderRadius: '0.375rem',
                                fontSize: '1rem',
                                boxSizing: 'border-box',
                                transition: 'border-color 0.2s',
                            }}
                            required
                        />
                        {errors.email && (
                            <p style={{
                                color: '#ef4444',
                                fontSize: '0.875rem',
                                marginTop: '0.25rem',
                                margin: '0.25rem 0 0 0',
                            }}>
                                {errors.email}
                            </p>
                        )}
                    </div>

                    {/* Contraseña */}
                    <div style={{ marginBottom: '2rem' }}>
                        <label style={{
                            display: 'block',
                            marginBottom: '0.5rem',
                            fontWeight: '500',
                            color: '#374151',
                        }}>
                            Contraseña
                        </label>
                        <input
                            type="password"
                            name="password"
                            value={formData.password}
                            onChange={handleChange}
                            placeholder="••••••••"
                            style={{
                                width: '100%',
                                padding: '0.75rem',
                                border: errors.password ? '2px solid #ef4444' : '1px solid #d1d5db',
                                borderRadius: '0.375rem',
                                fontSize: '1rem',
                                boxSizing: 'border-box',
                                transition: 'border-color 0.2s',
                            }}
                            required
                        />
                        {errors.password && (
                            <p style={{
                                color: '#ef4444',
                                fontSize: '0.875rem',
                                margin: '0.25rem 0 0 0',
                            }}>
                                {errors.password}
                            </p>
                        )}
                    </div>

                    {/* Botón Login */}
                    <button
                        type="submit"
                        disabled={loading}
                        style={{
                            width: '100%',
                            padding: '0.75rem',
                            backgroundColor: loading ? '#9ca3af' : '#667eea',
                            color: 'white',
                            border: 'none',
                            borderRadius: '0.375rem',
                            fontSize: '1rem',
                            fontWeight: '600',
                            cursor: loading ? 'not-allowed' : 'pointer',
                            transition: 'background-color 0.2s',
                            marginBottom: '1rem',
                        }}
                        onMouseEnter={(e) => {
                            if (!loading) e.target.style.backgroundColor = '#5568d3';
                        }}
                        onMouseLeave={(e) => {
                            if (!loading) e.target.style.backgroundColor = '#667eea';
                        }}
                    >
                        {loading ? 'Ingresando...' : 'Ingresar'}
                    </button>

                    {/* Enlace de vuelta */}
                    <div style={{ textAlign: 'center' }}>
                        <a
                            href="/"
                            style={{
                                color: '#667eea',
                                textDecoration: 'none',
                                fontSize: '0.875rem',
                                fontWeight: '500',
                            }}
                        >
                            ← Volver al inicio
                        </a>
                    </div>
                </form>

                {/* Info de demo */}
                <div style={{
                    marginTop: '2rem',
                    padding: '1rem',
                    backgroundColor: '#f0f9ff',
                    borderRadius: '0.375rem',
                    border: '1px solid #bfdbfe',
                    fontSize: '0.875rem',
                    color: '#1e40af',
                }}>
                    <p style={{ margin: '0 0 0.5rem 0', fontWeight: '500' }}>
                        🔐 Credenciales de prueba:
                    </p>
                    <p style={{ margin: '0.25rem 0' }}>
                        Email: tutor@primaria.local
                    </p>
                    <p style={{ margin: '0.25rem 0' }}>
                        Contraseña: password123
                    </p>
                </div>
            </div>
        </div>
    );
}