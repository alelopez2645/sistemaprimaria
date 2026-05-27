import { Link, usePage, router } from '@inertiajs/react';

export default function Index() {
    const { boletines } = usePage().props;

    const handleDelete = (id) => {
        if (confirm('¿Estás seguro de que deseas eliminar este boletín?')) {
            router.delete(`/boletines/${id}`);
        }
    };

    const obtenerColorPromedio = (promedio) => {
        if (promedio >= 9) return '#10b981';
        if (promedio >= 8) return '#3b82f6';
        if (promedio >= 7) return '#f59e0b';
        if (promedio >= 6) return '#ef4444';
        return '#7f1d1d';
    };

    const obtenerColorEstado = (aprobado) => {
        return aprobado ? '#dcfce7' : '#fee2e2';
    };

    const obtenerColorTextEstado = (aprobado) => {
        return aprobado ? '#166534' : '#991b1b';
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
                        Boletines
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
                    <Link href="/alumnos" style={{ color: '#3b82f6', textDecoration: 'none' }}>
                        📚 Alumnos
                    </Link>
                    <Link href="/calificaciones" style={{ color: '#3b82f6', textDecoration: 'none' }}>
                        📊 Calificaciones
                    </Link>
                    <Link href="/boletines" style={{ color: '#1f2937', textDecoration: 'none', fontWeight: '600' }}>
                        📄 Boletines
                    </Link>
                </div>
            </nav>

            {/* Main Content */}
            <main style={{ maxWidth: '1400px', margin: '0 auto', padding: '2rem' }}>
                <div style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    marginBottom: '2rem',
                }}>
                    <h2 style={{ fontSize: '1.875rem', fontWeight: 'bold', margin: 0, color: '#1f2937' }}>
                        Boletines de Calificaciones
                    </h2>
                    <Link
                        href="/boletines/create"
                        style={{
                            backgroundColor: '#3b82f6',
                            color: 'white',
                            padding: '0.5rem 1rem',
                            borderRadius: '0.375rem',
                            textDecoration: 'none',
                            fontWeight: '500',
                        }}
                    >
                        + Generar Boletín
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
                                    Alumno
                                </th>
                                <th style={{ padding: '1rem', textAlign: 'left', fontWeight: '600', color: '#374151' }}>
                                    Sección
                                </th>
                                <th style={{ padding: '1rem', textAlign: 'center', fontWeight: '600', color: '#374151' }}>
                                    Trimestre
                                </th>
                                <th style={{ padding: '1rem', textAlign: 'center', fontWeight: '600', color: '#374151' }}>
                                    Promedio
                                </th>
                                <th style={{ padding: '1rem', textAlign: 'center', fontWeight: '600', color: '#374151' }}>
                                    Estado
                                </th>
                                <th style={{ padding: '1rem', textAlign: 'center', fontWeight: '600', color: '#374151' }}>
                                    Acciones
                                </th>
                            </tr>
                        </thead>
                        <tbody>
                            {boletines.data.map((boletin) => (
                                <tr
                                    key={boletin.id}
                                    style={{ borderBottom: '1px solid #e5e7eb' }}
                                    onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#f9fafb'}
                                    onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
                                >
                                    <td style={{ padding: '1rem', color: '#374151', fontWeight: '500' }}>
                                        {boletin.alumno.nombre} {boletin.alumno.apellido}
                                    </td>
                                    <td style={{ padding: '1rem', color: '#374151' }}>
                                        Grado {boletin.seccion.grado} - Div. {boletin.seccion.division.toUpperCase()}
                                    </td>
                                    <td style={{ padding: '1rem', textAlign: 'center', color: '#374151' }}>
                                        Trimestre {boletin.trimestre}
                                    </td>
                                    <td style={{ padding: '1rem', textAlign: 'center' }}>
                                        <span style={{
                                            backgroundColor: obtenerColorPromedio(boletin.promedio_general),
                                            color: 'white',
                                            padding: '0.5rem 1rem',
                                            borderRadius: '0.375rem',
                                            fontWeight: 'bold',
                                        }}>
                                            {boletin.promedio_general ? boletin.promedio_general.toFixed(1) : '-'}
                                        </span>
                                    </td>
                                    <td style={{ padding: '1rem', textAlign: 'center' }}>
                                        <span style={{
                                            backgroundColor: obtenerColorEstado(boletin.aprobado),
                                            color: obtenerColorTextEstado(boletin.aprobado),
                                            padding: '0.25rem 0.75rem',
                                            borderRadius: '0.25rem',
                                            fontSize: '0.875rem',
                                            fontWeight: '500',
                                        }}>
                                            {boletin.aprobado ? 'Aprobado' : 'Desaprobado'}
                                        </span>
                                    </td>
                                    <td style={{ padding: '1rem', textAlign: 'center' }}>
                                        <div style={{ display: 'flex', gap: '0.5rem', justifyContent: 'center' }}>
                                            <Link
                                                href={`/boletines/${boletin.id}`}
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
                                                href={`/boletines/${boletin.id}/edit`}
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
                                                onClick={() => handleDelete(boletin.id)}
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

                    {boletines.data.length === 0 && (
                        <div style={{
                            padding: '2rem',
                            textAlign: 'center',
                            color: '#6b7280',
                        }}>
                            <p>No hay boletines generados. <Link href="/boletines/create">Generar uno</Link></p>
                        </div>
                    )}
                </div>

                {/* Paginación */}
                {boletines.links && (
                    <div style={{ marginTop: '2rem', textAlign: 'center', fontSize: '0.875rem', color: '#6b7280' }}>
                        {boletines.to} de {boletines.total} registros
                    </div>
                )}
            </main>
        </div>
    );
}