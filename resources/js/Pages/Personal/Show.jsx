import { Link, router, usePage } from '@inertiajs/react';

export default function Show() {
    const { personal } = usePage().props;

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
                        Detalle de Personal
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
            <main style={{ maxWidth: '1000px', margin: '0 auto', padding: '2rem' }}>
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

                {/* Información Personal */}
                <div style={{
                    backgroundColor: 'white',
                    padding: '2rem',
                    borderRadius: '0.5rem',
                    boxShadow: '0 1px 3px rgba(0, 0, 0, 0.1)',
                    marginBottom: '2rem',
                }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', marginBottom: '2rem' }}>
                        <div>
                            <h2 style={{
                                fontSize: '1.875rem',
                                fontWeight: 'bold',
                                margin: '0 0 0.5rem 0',
                                color: '#1f2937',
                            }}>
                                {personal.nombre} {personal.apellido}
                            </h2>
                            <p style={{ color: '#6b7280', margin: '0.25rem 0' }}>
                                <strong>Legajo:</strong> <code style={{ backgroundColor: '#f3f4f6', padding: '0.25rem 0.5rem' }}>{personal.legajo}</code>
                            </p>
                            <p style={{ color: '#6b7280', margin: '0.25rem 0' }}>
                                <strong>DNI:</strong> {personal.dni}
                            </p>
                        </div>
                        <div style={{ textAlign: 'right' }}>
                            <Link
                                href={`/personal/${personal.id}/edit`}
                                style={{
                                    backgroundColor: '#10b981',
                                    color: 'white',
                                    padding: '0.5rem 1rem',
                                    borderRadius: '0.375rem',
                                    textDecoration: 'none',
                                    marginRight: '0.5rem',
                                }}
                            >
                                Editar
                            </Link>
                            <button
                                onClick={() => {
                                    if (confirm('¿Estás seguro?')) {
                                        router.delete(`/personal/${personal.id}`);
                                    }
                                }}
                                style={{
                                    backgroundColor: '#ef4444',
                                    color: 'white',
                                    padding: '0.5rem 1rem',
                                    borderRadius: '0.375rem',
                                    border: 'none',
                                    cursor: 'pointer',
                                }}
                            >
                                Eliminar
                            </button>
                        </div>
                    </div>

                    <div style={{
                        display: 'grid',
                        gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
                        gap: '1.5rem',
                    }}>
                        <div style={{ backgroundColor: '#f0fdf4', padding: '1rem', borderRadius: '0.375rem' }}>
                            <p style={{ margin: '0 0 0.5rem 0', color: '#166534', fontWeight: '600' }}>Email</p>
                            <p style={{ margin: 0, color: '#374151' }}>{personal.usuario.email}</p>
                        </div>

                        <div style={{ backgroundColor: '#eff6ff', padding: '1rem', borderRadius: '0.375rem' }}>
                            <p style={{ margin: '0 0 0.5rem 0', color: '#1e40af', fontWeight: '600' }}>Rol</p>
                            <p style={{ margin: 0, color: '#374151' }}>{personal.usuario.role.nombre}</p>
                        </div>

                        <div style={{ backgroundColor: '#fef3c7', padding: '1rem', borderRadius: '0.375rem' }}>
                            <p style={{ margin: '0 0 0.5rem 0', color: '#92400e', fontWeight: '600' }}>Tipo</p>
                            <p style={{ margin: 0, color: '#374151' }}>
                                {personal.tipo === 'docente' ? 'Docente' : 'No Docente'}
                            </p>
                        </div>

                        <div style={{ backgroundColor: '#fce7f3', padding: '1rem', borderRadius: '0.375rem' }}>
                            <p style={{ margin: '0 0 0.5rem 0', color: '#831843', fontWeight: '600' }}>
                                {personal.tipo === 'docente' ? 'Título' : 'Cargo'}
                            </p>
                            <p style={{ margin: 0, color: '#374151' }}>
                                {personal.tipo === 'docente' ? personal.titulo : personal.cargo}
                            </p>
                        </div>

                        <div style={{ backgroundColor: '#dcfce7', padding: '1rem', borderRadius: '0.375rem' }}>
                            <p style={{ margin: '0 0 0.5rem 0', color: '#166534', fontWeight: '600' }}>Fecha de Ingreso</p>
                            <p style={{ margin: 0, color: '#374151' }}>
                                {new Date(personal.fecha_ingreso).toLocaleDateString('es-AR')}
                            </p>
                        </div>

                        <div style={{ backgroundColor: '#e0e7ff', padding: '1rem', borderRadius: '0.375rem' }}>
                            <p style={{ margin: '0 0 0.5rem 0', color: '#3730a3', fontWeight: '600' }}>Estado</p>
                            <p style={{ margin: 0, color: '#374151' }}>
                                <span style={{
                                    backgroundColor: personal.situacion_revista === 'activo' ? '#dcfce7' : '#fed7aa',
                                    color: personal.situacion_revista === 'activo' ? '#166534' : '#92400e',
                                    padding: '0.25rem 0.75rem',
                                    borderRadius: '0.25rem',
                                    display: 'inline-block',
                                }}>
                                    {personal.situacion_revista === 'activo' ? 'Activo' : 
                                     personal.situacion_revista === 'licencia' ? 'En Licencia' : 'Jubilado'}
                                </span>
                            </p>
                        </div>
                    </div>
                </div>

                {/* Asistencias */}
                <div style={{
                    backgroundColor: 'white',
                    padding: '2rem',
                    borderRadius: '0.5rem',
                    boxShadow: '0 1px 3px rgba(0, 0, 0, 0.1)',
                    marginBottom: '2rem',
                }}>
                    <h3 style={{
                        fontSize: '1.25rem',
                        fontWeight: 'bold',
                        marginBottom: '1rem',
                        color: '#1f2937',
                    }}>
                        Asistencias Recientes
                    </h3>

                    {personal.asistencias && personal.asistencias.length > 0 ? (
                        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                            <thead>
                                <tr style={{ backgroundColor: '#f3f4f6', borderBottom: '1px solid #e5e7eb' }}>
                                    <th style={{ padding: '0.75rem', textAlign: 'left', fontWeight: '600', color: '#374151' }}>
                                        Fecha
                                    </th>
                                    <th style={{ padding: '0.75rem', textAlign: 'left', fontWeight: '600', color: '#374151' }}>
                                        Estado
                                    </th>
                                    <th style={{ padding: '0.75rem', textAlign: 'left', fontWeight: '600', color: '#374151' }}>
                                        Observación
                                    </th>
                                </tr>
                            </thead>
                            <tbody>
                                {personal.asistencias.slice(0, 10).map((asistencia) => (
                                    <tr key={asistencia.id} style={{ borderBottom: '1px solid #e5e7eb' }}>
                                        <td style={{ padding: '0.75rem', color: '#374151' }}>
                                            {new Date(asistencia.fecha).toLocaleDateString('es-AR')}
                                        </td>
                                        <td style={{ padding: '0.75rem', color: '#374151' }}>
                                            <span style={{
                                                backgroundColor: asistencia.estado === 'presente' ? '#dcfce7' : '#fed7aa',
                                                color: asistencia.estado === 'presente' ? '#166534' : '#92400e',
                                                padding: '0.25rem 0.75rem',
                                                borderRadius: '0.25rem',
                                                fontSize: '0.875rem',
                                            }}>
                                                {asistencia.estado}
                                            </span>
                                        </td>
                                        <td style={{ padding: '0.75rem', color: '#6b7280', fontSize: '0.875rem' }}>
                                            {asistencia.observacion || '-'}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    ) : (
                        <p style={{ color: '#6b7280' }}>No hay registros de asistencia.</p>
                    )}
                </div>

                {/* Licencias */}
                <div style={{
                    backgroundColor: 'white',
                    padding: '2rem',
                    borderRadius: '0.5rem',
                    boxShadow: '0 1px 3px rgba(0, 0, 0, 0.1)',
                }}>
                    <h3 style={{
                        fontSize: '1.25rem',
                        fontWeight: 'bold',
                        marginBottom: '1rem',
                        color: '#1f2937',
                    }}>
                        Licencias
                    </h3>

                    {personal.licencias && personal.licencias.length > 0 ? (
                        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                            <thead>
                                <tr style={{ backgroundColor: '#f3f4f6', borderBottom: '1px solid #e5e7eb' }}>
                                    <th style={{ padding: '0.75rem', textAlign: 'left', fontWeight: '600', color: '#374151' }}>
                                        Tipo
                                    </th>
                                    <th style={{ padding: '0.75rem', textAlign: 'left', fontWeight: '600', color: '#374151' }}>
                                        Desde
                                    </th>
                                    <th style={{ padding: '0.75rem', textAlign: 'left', fontWeight: '600', color: '#374151' }}>
                                        Hasta
                                    </th>
                                    <th style={{ padding: '0.75rem', textAlign: 'left', fontWeight: '600', color: '#374151' }}>
                                        Estado
                                    </th>
                                </tr>
                            </thead>
                            <tbody>
                                {personal.licencias.map((licencia) => (
                                    <tr key={licencia.id} style={{ borderBottom: '1px solid #e5e7eb' }}>
                                        <td style={{ padding: '0.75rem', color: '#374151' }}>
                                            {licencia.tipo}
                                        </td>
                                        <td style={{ padding: '0.75rem', color: '#374151' }}>
                                            {new Date(licencia.fecha_inicio).toLocaleDateString('es-AR')}
                                        </td>
                                        <td style={{ padding: '0.75rem', color: '#374151' }}>
                                            {new Date(licencia.fecha_fin).toLocaleDateString('es-AR')}
                                        </td>
                                        <td style={{ padding: '0.75rem', color: '#374151' }}>
                                            <span style={{
                                                backgroundColor: licencia.estado === 'aprobada' ? '#dcfce7' : 
                                                              licencia.estado === 'solicitada' ? '#fef3c7' : '#fed7aa',
                                                color: licencia.estado === 'aprobada' ? '#166534' : 
                                                       licencia.estado === 'solicitada' ? '#92400e' : '#9a3412',
                                                padding: '0.25rem 0.75rem',
                                                borderRadius: '0.25rem',
                                                fontSize: '0.875rem',
                                            }}>
                                                {licencia.estado}
                                            </span>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    ) : (
                        <p style={{ color: '#6b7280' }}>No hay licencias registradas.</p>
                    )}
                </div>
            </main>
        </div>
    );
}