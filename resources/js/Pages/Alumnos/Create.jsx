import { useState } from 'react';
import { Link, router, usePage } from '@inertiajs/react';

export default function Create() {
    const { tutores } = usePage().props;
    const [formData, setFormData] = useState({
        nombre: '',
        apellido: '',
        dni: '',
        email: '',
        fecha_nacimiento: '',
        genero: '',
        domicilio: '',
        telefono: '',
        datos_medicos: '',
        alergias: '',
        obra_social: '',
        tutor_ids: [],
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

    const handleTutorChange = (tutorId, checked) => {
        setFormData(prev => ({
            ...prev,
            tutor_ids: checked
                ? [...prev.tutor_ids, tutorId]
                : prev.tutor_ids.filter(id => id !== tutorId),
        }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setErrors({});

        router.post('/alumnos', formData, {
            onError: (errors) => {
                setErrors(errors);
                setLoading(false);
            },
        });
    };

    return (
        <div style={{ minHeight: '100vh', backgroundColor: '#f9fafb' }}>
            {/* Header */}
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
                        Agregar Alumno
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

            {/* Main Content */}
            <main style={{ maxWidth: '800px', margin: '0 auto', padding: '2rem' }}>
                <Link
                    href="/alumnos"
                    style={{
                        color: '#3b82f6',
                        textDecoration: 'none',
                        marginBottom: '1rem',
                        display: 'inline-block',
                    }}
                >
                    ← Volver al listado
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
                        Nuevo Alumno
                    </h2>

                    <form onSubmit={handleSubmit}>
                        {/* Fila 1: Nombre y Apellido */}
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1rem' }}>
                            <div>
                                <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '500', color: '#374151' }}>
                                    Nombre *
                                </label>
                                <input
                                    type="text"
                                    name="nombre"
                                    value={formData.nombre}
                                    onChange={handleChange}
                                    style={{
                                        width: '100%',
                                        padding: '0.5rem',
                                        border: errors.nombre ? '1px solid #ef4444' : '1px solid #d1d5db',
                                        borderRadius: '0.375rem',
                                        boxSizing: 'border-box',
                                    }}
                                    required
                                />
                                {errors.nombre && <p style={{ color: '#ef4444', fontSize: '0.875rem', marginTop: '0.25rem' }}>{errors.nombre}</p>}
                            </div>
                            <div>
                                <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '500', color: '#374151' }}>
                                    Apellido *
                                </label>
                                <input
                                    type="text"
                                    name="apellido"
                                    value={formData.apellido}
                                    onChange={handleChange}
                                    style={{
                                        width: '100%',
                                        padding: '0.5rem',
                                        border: errors.apellido ? '1px solid #ef4444' : '1px solid #d1d5db',
                                        borderRadius: '0.375rem',
                                        boxSizing: 'border-box',
                                    }}
                                    required
                                />
                                {errors.apellido && <p style={{ color: '#ef4444', fontSize: '0.875rem', marginTop: '0.25rem' }}>{errors.apellido}</p>}
                            </div>
                        </div>

                        {/* Fila 2: DNI y Email */}
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1rem' }}>
                            <div>
                                <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '500', color: '#374151' }}>
                                    DNI *
                                </label>
                                <input
                                    type="text"
                                    name="dni"
                                    value={formData.dni}
                                    onChange={handleChange}
                                    placeholder="12345678"
                                    style={{
                                        width: '100%',
                                        padding: '0.5rem',
                                        border: errors.dni ? '1px solid #ef4444' : '1px solid #d1d5db',
                                        borderRadius: '0.375rem',
                                        boxSizing: 'border-box',
                                    }}
                                    required
                                />
                                {errors.dni && <p style={{ color: '#ef4444', fontSize: '0.875rem', marginTop: '0.25rem' }}>{errors.dni}</p>}
                            </div>
                            <div>
                                <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '500', color: '#374151' }}>
                                    Email *
                                </label>
                                <input
                                    type="email"
                                    name="email"
                                    value={formData.email}
                                    onChange={handleChange}
                                    placeholder="alumno@primaria.local"
                                    style={{
                                        width: '100%',
                                        padding: '0.5rem',
                                        border: errors.email ? '1px solid #ef4444' : '1px solid #d1d5db',
                                        borderRadius: '0.375rem',
                                        boxSizing: 'border-box',
                                    }}
                                    required
                                />
                                {errors.email && <p style={{ color: '#ef4444', fontSize: '0.875rem', marginTop: '0.25rem' }}>{errors.email}</p>}
                            </div>
                        </div>

                        {/* Fila 3: Fecha de Nacimiento y Género */}
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1rem' }}>
                            <div>
                                <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '500', color: '#374151' }}>
                                    Fecha de Nacimiento *
                                </label>
                                <input
                                    type="date"
                                    name="fecha_nacimiento"
                                    value={formData.fecha_nacimiento}
                                    onChange={handleChange}
                                    style={{
                                        width: '100%',
                                        padding: '0.5rem',
                                        border: errors.fecha_nacimiento ? '1px solid #ef4444' : '1px solid #d1d5db',
                                        borderRadius: '0.375rem',
                                        boxSizing: 'border-box',
                                    }}
                                    required
                                />
                                {errors.fecha_nacimiento && <p style={{ color: '#ef4444', fontSize: '0.875rem', marginTop: '0.25rem' }}>{errors.fecha_nacimiento}</p>}
                            </div>
                            <div>
                                <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '500', color: '#374151' }}>
                                    Género
                                </label>
                                <select
                                    name="genero"
                                    value={formData.genero}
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
                                    <option value="masculino">Masculino</option>
                                    <option value="femenino">Femenino</option>
                                    <option value="otro">Otro</option>
                                </select>
                            </div>
                        </div>

                        {/* Fila 4: Domicilio y Teléfono */}
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1rem' }}>
                            <div>
                                <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '500', color: '#374151' }}>
                                    Domicilio
                                </label>
                                <input
                                    type="text"
                                    name="domicilio"
                                    value={formData.domicilio}
                                    onChange={handleChange}
                                    placeholder="Calle y número"
                                    style={{
                                        width: '100%',
                                        padding: '0.5rem',
                                        border: '1px solid #d1d5db',
                                        borderRadius: '0.375rem',
                                        boxSizing: 'border-box',
                                    }}
                                />
                            </div>
                            <div>
                                <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '500', color: '#374151' }}>
                                    Teléfono
                                </label>
                                <input
                                    type="text"
                                    name="telefono"
                                    value={formData.telefono}
                                    onChange={handleChange}
                                    placeholder="Ej: 3886123456"
                                    style={{
                                        width: '100%',
                                        padding: '0.5rem',
                                        border: '1px solid #d1d5db',
                                        borderRadius: '0.375rem',
                                        boxSizing: 'border-box',
                                    }}
                                />
                            </div>
                        </div>

                        {/* Fila 5: Datos Médicos y Alergias */}
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1rem' }}>
                            <div>
                                <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '500', color: '#374151' }}>
                                    Datos Médicos
                                </label>
                                <textarea
                                    name="datos_medicos"
                                    value={formData.datos_medicos}
                                    onChange={handleChange}
                                    placeholder="Enfermedades, condiciones, etc."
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
                            <div>
                                <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '500', color: '#374151' }}>
                                    Alergias
                                </label>
                                <textarea
                                    name="alergias"
                                    value={formData.alergias}
                                    onChange={handleChange}
                                    placeholder="Alergias conocidas"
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
                        </div>

                        {/* Obra Social */}
                        <div style={{ marginBottom: '1.5rem' }}>
                            <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '500', color: '#374151' }}>
                                Obra Social
                            </label>
                            <input
                                type="text"
                                name="obra_social"
                                value={formData.obra_social}
                                onChange={handleChange}
                                placeholder="Nombre de la obra social"
                                style={{
                                    width: '100%',
                                    padding: '0.5rem',
                                    border: '1px solid #d1d5db',
                                    borderRadius: '0.375rem',
                                    boxSizing: 'border-box',
                                }}
                            />
                        </div>

                        {/* Selección de Tutores */}
                        <div style={{ marginBottom: '2rem' }}>
                            <label style={{ display: 'block', marginBottom: '1rem', fontWeight: '600', color: '#1f2937' }}>
                                Tutores
                            </label>
                            <div style={{
                                backgroundColor: '#f9fafb',
                                padding: '1rem',
                                borderRadius: '0.375rem',
                                maxHeight: '300px',
                                overflowY: 'auto',
                            }}>
                                {tutores.length > 0 ? (
                                    tutores.map(tutor => (
                                        <label
                                            key={tutor.id}
                                            style={{
                                                display: 'flex',
                                                alignItems: 'center',
                                                marginBottom: '0.75rem',
                                                cursor: 'pointer',
                                            }}
                                        >
                                            <input
                                                type="checkbox"
                                                checked={formData.tutor_ids.includes(tutor.id)}
                                                onChange={(e) => handleTutorChange(tutor.id, e.target.checked)}
                                                style={{ marginRight: '0.5rem', cursor: 'pointer' }}
                                            />
                                            <span style={{ color: '#374151' }}>
                                                {tutor.nombre} {tutor.apellido} ({tutor.vinculo})
                                            </span>
                                        </label>
                                    ))
                                ) : (
                                    <p style={{ color: '#6b7280', margin: 0 }}>
                                        No hay tutores disponibles. <Link href="/tutores">Crear uno</Link>
                                    </p>
                                )}
                            </div>
                        </div>

                        {/* Botones */}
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
                                {loading ? 'Guardando...' : 'Guardar Alumno'}
                            </button>
                            <Link
                                href="/alumnos"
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