import { Link, usePage, router } from '@inertiajs/react';

export default function Index() {
    const { alumnos } = usePage().props;

    const handleDelete = (id) => {
        if (confirm('¿Estás seguro de que deseas eliminar este alumno?')) {
            router.delete(`/alumnos/${id}`);
        }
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
                        Gestión de Alumnos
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

            {/* Navigation */}
            <nav style={{
                backgroundColor: '#f3f4f6',
                padding: '1rem',
                borderBottom: '1px solid #e5e7eb',
            }}>
                <div style={{ maxWidth: '1200px', margin: '0 auto', display: 'flex', gap: '2rem' }}>
                    <Link href="/personal" style={{ color: '#3b82f6', textDecoration: 'none' }}>
                        👥 Personal
                    </Link>
                    <Link href="/alumnos" style={{ color: '#1f2937', textDecoration: 'none', fontWeight: '600' }}>
                        📚 Alumnos
                    </Link>
                    <Link href="/asistencia/dashboard" style={{ color: '#3b82f6', textDecoration: 'none' }}>
                        ✓ Asistencia
                    </Link>
                </div>
            </nav>

            {/* Main Content */}
            <main style={{ maxWidth: '1200px', margin: '0 auto', padding: '2rem' }}>
                <div style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    marginBottom: '2rem',
                }}>
                    <h2 style={{ fontSize: '1.875rem', fontWeight: 'bold', margin: 0, color: '#1f2937' }}>
                        Alumnos de la Institución
                    </h2>
                    <Link
                        href="/alumnos/create"
                        style={{
                            backgroundColor: '#3b82f6',
                            color: 'white',
                            padding: '0.5rem 1rem',
                            borderRadius: '0.375rem',
                            textDecoration: 'none',
                            fontWeight: '500',
                        }}
                    >
                        + Agregar Alumno
                    </Link>
                </div>

                {/* Tabla */}
                <div style={{
                    backgroundColor: 'white',
                    borderRadius: '0.5rem',
                    boxShadow: '0 1px 3px rgba(0, 0, 0, 0.1)',
                    overflow: 'hidden',
                }}>
                    <table style={{
                        width: '100%',
                        borderCollapse: 'collapse',
                    }}>
                        <thead>
                            <tr style={{ backgroundColor: '#f3f4f6', borderBottom: '1px solid #e5e7eb' }}>
                                <th style={{ padding: '1rem', textAlign: 'left', fontWeight: '600', color: '#374151' }}>
                                    Legajo
                                </th>
                                <th style={{ padding: '1rem', textAlign: 'left', fontWeight: '600', color: '#374151' }}>
                                    Nombre
                                </th>
                                <th style={{ padding: '1rem', textAlign: 'left', fontWeight: '600', color: '#374151' }}>
                                    DNI
                                </th>
                                <th style={{ padding: '1rem', textAlign: 'left', fontWeight: '600', color: '#374151' }}>
                                    Email
                                </th>
                                <th style={{ padding: '1rem', textAlign: 'left', fontWeight: '600', color: '#374151' }}>
                                    Tutores
                                </th>
                                <th style={{ padding: '1rem', textAlign: 'center', fontWeight: '600', color: '#374151' }}>
                                    Acciones
                                </th>
                            </tr>
                        </thead>
                        <tbody>
                            {alumnos.data.map((alumno) => (
                                <tr
                                    key={alumno.id}
                                    style={{ borderBottom: '1px solid #e5e7eb' }}
                                    onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#f9fafb'}
                                    onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
                                >
                                    <td style={{ padding: '1rem', color: '#374151' }}>
                                        <code style={{ fontSize: '0.875rem', backgroundColor: '#f3f4f6', padding: '0.25rem 0.5rem' }}>
                                            {alumno.legajo}
                                        </code>
                                    </td>
                                    <td style={{ padding: '1rem', color: '#374151', fontWeight: '500' }}>
                                        {alumno.nombre} {alumno.apellido}
                                    </td>
                                    <td style={{ padding: '1rem', color: '#374151' }}>
                                        {alumno.dni}
                                    </td>
                                    <td style={{ padding: '1rem', color: '#374151', fontSize: '0.875rem' }}>
                                        {alumno.usuario.email}
                                    </td>
                                    <td style={{ padding: '1rem', color: '#374151' }}>
                                        <span style={{
                                            backgroundColor: '#f0fdf4',
                                            color: '#166534',
                                            padding: '0.25rem 0.75rem',
                                            borderRadius: '0.25rem',
                                            fontSize: '0.875rem',
                                        }}>
                                            {alumno.tutores.length} tutores
                                        </span>
                                    </td>
                                    <td style={{ padding: '1rem', textAlign: 'center' }}>
                                        <div style={{ display: 'flex', gap: '0.5rem', justifyContent: 'center' }}>
                                            <Link
                                                href={`/alumnos/${alumno.id}`}
                                                style={{
                                                    backgroundColor: '#3b82f6',
                                                    color: 'white',
                                                    padding: '0.25rem 0.75rem',
                                                    borderRadius: '0.25rem',
                                                    textDecoration: 'none',
                                                    fontSize: '0.875rem',
                                                }}
                                            >
                                                Ver
                                            </Link>
                                            <Link
                                                href={`/alumnos/${alumno.id}/edit`}
                                                style={{
                                                    backgroundColor: '#10b981',
                                                    color: 'white',
                                                    padding: '0.25rem 0.75rem',
                                                    borderRadius: '0.25rem',
                                                    textDecoration: 'none',
                                                    fontSize: '0.875rem',
                                                }}
                                            >
                                                Editar
                                            </Link>
                                            <button
                                                onClick={() => handleDelete(alumno.id)}
                                                style={{
                                                    backgroundColor: '#ef4444',
                                                    color: 'white',
                                                    padding: '0.25rem 0.75rem',
                                                    borderRadius: '0.25rem',
                                                    border: 'none',
                                                    cursor: 'pointer',
                                                    fontSize: '0.875rem',
                                                }}
                                            >
                                                Eliminar
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>

                    {alumnos.data.length === 0 && (
                        <div style={{
                            padding: '2rem',
                            textAlign: 'center',
                            color: '#6b7280',
                        }}>
                            <p>No hay alumnos registrados. <Link href="/alumnos/create">Crear uno</Link></p>
                        </div>
                    )}
                </div>

                {/* Paginación */}
                {alumnos.links && (
                    <div style={{ marginTop: '2rem', textAlign: 'center', fontSize: '0.875rem', color: '#6b7280' }}>
                        {alumnos.to} de {alumnos.total} registros
                    </div>
                )}
            </main>
        </div>
    );
}