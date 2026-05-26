import { useState } from 'react';
import { Link, router, usePage } from '@inertiajs/react';

export default function Edit() {
    const { personal, roles } = usePage().props;
    const [formData, setFormData] = useState({
        nombre: personal.nombre,
        apellido: personal.apellido,
        email: personal.usuario.email,
        cargo: personal.cargo || '',
        titulo: personal.titulo || '',
        situacion_revista: personal.situacion_revista,
        role_id: personal.usuario.role_id,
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

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setErrors({});

        router.put(`/personal/${personal.id}`, formData, {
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
                        Editar Personal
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
                    href="/personal"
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
                        marginBottom: '0.5rem',
                        color: '#1f2937',
                    }}>
                        Editar Personal
                    </h2>
                    <p style={{ color: '#6b7280', marginBottom: '2rem' }}>
                        Legajo: <code style={{ backgroundColor: '#f3f4f6', padding: '0.25rem 0.5rem' }}>{personal.legajo}</code>
                    </p>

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

                        {/* Fila 2: Email y Rol */}
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1rem' }}>
                            <div>
                                <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '500', color: '#374151' }}>
                                    Email *
                                </label>
                                <input
                                    type="email"
                                    name="email"
                                    value={formData.email}
                                    onChange={handleChange}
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
                            <div>
                                <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '500', color: '#374151' }}>
                                    Rol *
                                </label>
                                <select
                                    name="role_id"
                                    value={formData.role_id}
                                    onChange={handleChange}
                                    style={{
                                        width: '100%',
                                        padding: '0.5rem',
                                        border: errors.role_id ? '1px solid #ef4444' : '1px solid #d1d5db',
                                        borderRadius: '0.375rem',
                                        boxSizing: 'border-box',
                                    }}
                                    required
                                >
                                    <option value="">Seleccionar rol...</option>
                                    {roles.map(role => (
                                        <option key={role.id} value={role.id}>
                                            {role.nombre}
                                        </option>
                                    ))}
                                </select>
                                {errors.role_id && <p style={{ color: '#ef4444', fontSize: '0.875rem', marginTop: '0.25rem' }}>{errors.role_id}</p>}
                            </div>
                        </div>

                        {/* Fila 3: Título/Cargo y Estado */}
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1rem' }}>
                            <div>
                                <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '500', color: '#374151' }}>
                                    {personal.tipo === 'docente' ? 'Título' : 'Cargo'} *
                                </label>
                                <input
                                    type="text"
                                    name={personal.tipo === 'docente' ? 'titulo' : 'cargo'}
                                    value={personal.tipo === 'docente' ? formData.titulo : formData.cargo}
                                    onChange={handleChange}
                                    style={{
                                        width: '100%',
                                        padding: '0.5rem',
                                        border: '1px solid #d1d5db',
                                        borderRadius: '0.375rem',
                                        boxSizing: 'border-box',
                                    }}
                                    required
                                />
                                {errors.titulo && <p style={{ color: '#ef4444', fontSize: '0.875rem', marginTop: '0.25rem' }}>{errors.titulo}</p>}
                                {errors.cargo && <p style={{ color: '#ef4444', fontSize: '0.875rem', marginTop: '0.25rem' }}>{errors.cargo}</p>}
                            </div>
                            <div>
                                <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '500', color: '#374151' }}>
                                    Situación de Revista *
                                </label>
                                <select
                                    name="situacion_revista"
                                    value={formData.situacion_revista}
                                    onChange={handleChange}
                                    style={{
                                        width: '100%',
                                        padding: '0.5rem',
                                        border: '1px solid #d1d5db',
                                        borderRadius: '0.375rem',
                                        boxSizing: 'border-box',
                                    }}
                                >
                                    <option value="activo">Activo</option>
                                    <option value="licencia">Licencia</option>
                                    <option value="jubilado">Jubilado</option>
                                </select>
                            </div>
                        </div>

                        {/* Botones */}
                        <div style={{ display: 'flex', gap: '1rem', marginTop: '2rem' }}>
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
                                href="/personal"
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