import { Link, router, usePage } from '@inertiajs/react';

export default function Show() {
    const { alumno } = usePage().props;

    const calcularEdad = (fechaNacimiento) => {
        const hoy = new Date();
        const nacimiento = new Date(fechaNacimiento);
        let edad = hoy.getFullYear() - nacimiento.getFullYear();
        const mes = hoy.getMonth() - nacimiento.getMonth();
        if (mes < 0 || (mes === 0 && hoy.getDate() < nacimiento.getDate())) {
            edad--;
        }
        return edad;
    };

    const handleDelete = () => {
        if (confirm('¿Estás seguro de que deseas eliminar este alumno? Esta acción no se puede deshacer.')) {
            router.delete(`/alumnos/${alumno.id}`);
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
                        Detalle de Alumno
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
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', marginBottom: '2rem' }}>
                    <Link
                        href="/alumnos"
                        style={{
                            color: '#3b82f6',
                            textDecoration: 'none',
                        }}
                    >
                        ← Volver al listado
                    </Link>
                    <div style={{ display: 'flex', gap: '1rem' }}>
                        <Link
                            href={`/alumnos/${alumno.id}/edit`}
                            style={{
                                backgroundColor: '#10b981',
                                color: 'white',
                                padding: '0.5rem 1rem',
                                borderRadius: '0.375rem',
                                textDecoration: 'none',
                                fontWeight: '500',
                            }}
                        >
                            ✏️ Editar
                        </Link>
                        <button
                            onClick={handleDelete}
                            style={{
                                backgroundColor: '#ef4444',
                                color: 'white',
                                padding: '0.5rem 1rem',
                                borderRadius: '0.375rem',
                                border: 'none',
                                cursor: 'pointer',
                                fontWeight: '500',
                            }}
                        >
                            🗑️ Eliminar
                        </button>
                    </div>
                </div>

                {/* Información Personal */}
                <div style={{
                    backgroundColor: 'white',
                    padding: '2rem',
                    borderRadius: '0.5rem',
                    boxShadow: '0 1px 3px rgba(0, 0, 0, 0.1)',
                    marginBottom: '2rem',
                }}>
                    <h2 style={{
                        fontSize: '1.875rem',
                        fontWeight: 'bold',
                        marginBottom: '0.5rem',
                        color: '#1f2937',
                    }}>
                        {alumno.nombre} {alumno.apellido}
                    </h2>
                    <p style={{ color: '#6b7280', marginBottom: '2rem' }}>
                        Legajo: <code style={{ backgroundColor: '#f3f4f6', padding: '0.25rem 0.5rem' }}>{alumno.legajo}</code>
                    </p>

                    {/* Grid de Información */}
                    <div style={{
                        display: 'grid',
                        gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
                        gap: '1.5rem',
                    }}>
                        <div>
                            <p style={{ color: '#6b7280', fontSize: '0.875rem', fontWeight: '500', margin: '0 0 0.25rem 0' }}>
                                DNI
                            </p>
                            <p style={{ color: '#1f2937', margin: 0, fontSize: '1rem' }}>
                                {alumno.dni}
                            </p>
                        </div>

                        <div>
                            <p style={{ color: '#6b7280', fontSize: '0.875rem', fontWeight: '500', margin: '0 0 0.25rem 0' }}>
                                Email
                            </p>
                            <p style={{ color: '#1f2937', margin: 0, fontSize: '1rem' }}>
                                {alumno.usuario.email}
                            </p>
                        </div>

                        <div>
                            <p style={{ color: '#6b7280', fontSize: '0.875rem', fontWeight: '500', margin: '0 0 0.25rem 0' }}>
                                Fecha de Nacimiento
                            </p>
                            <p style={{ color: '#1f2937', margin: 0, fontSize: '1rem' }}>
                                {new Date(alumno.fecha_nacimiento).toLocaleDateString('es-AR')} ({calcularEdad(alumno.fecha_nacimiento)} años)
                            </p>
                        </div>

                        <div>
                            <p style={{ color: '#6b7280', fontSize: '0.875rem', fontWeight: '500', margin: '0 0 0.25rem 0' }}>
                                Género
                            </p>
                            <p style={{ color: '#1f2937', margin: 0, fontSize: '1rem' }}>
                                {alumno.genero ? alumno.genero.charAt(0).toUpperCase() + alumno.genero.slice(1) : '-'}
                            </p>
                        </div>

                        <div>
                            <p style={{ color: '#6b7280', fontSize: '0.875rem', fontWeight: '500', margin: '0 0 0.25rem 0' }}>
                                Teléfono
                            </p>
                            <p style={{ color: '#1f2937', margin: 0, fontSize: '1rem' }}>
                                {alumno.telefono || '-'}
                            </p>
                        </div>

                        <div>
                            <p style={{ color: '#6b7280', fontSize: '0.875rem', fontWeight: '500', margin: '0 0 0.25rem 0' }}>
                                Obra Social
                            </p>
                            <p style={{ color: '#1f2937', margin: 0, fontSize: '1rem' }}>
                                {alumno.obra_social || '-'}
                            </p>
                        </div>
                    </div>

                    {/* Domicilio */}
                    {alumno.domicilio && (
                        <div style={{ marginTop: '1.5rem', paddingTop: '1.5rem', borderTop: '1px solid #e5e7eb' }}>
                            <p style={{ color: '#6b7280', fontSize: '0.875rem', fontWeight: '500', margin: '0 0 0.25rem 0' }}>
                                Domicilio
                            </p>
                            <p style={{ color: '#1f2937', margin: 0, fontSize: '1rem' }}>
                                {alumno.domicilio}
                            </p>
                        </div>
                    )}
                </div>

                {/* Datos Médicos */}
                {(alumno.datos_medicos || alumno.alergias) && (
                    <div style={{
                        backgroundColor: '#fef3c7',
                        padding: '2rem',
                        borderRadius: '0.5rem',
                        border: '1px solid #fcd34d',
                        marginBottom: '2rem',
                    }}>
                        <h3 style={{
                            fontSize: '1.25rem',
                            fontWeight: 'bold',
                            marginBottom: '1rem',
                            color: '#92400e',
                        }}>
                            ⚠️ Información Médica
                        </h3>

                        {alumno.datos_medicos && (
                            <div style={{ marginBottom: '1rem' }}>
                                <p style={{ color: '#92400e', fontSize: '0.875rem', fontWeight: '500', margin: '0 0 0.5rem 0' }}>
                                    Datos Médicos
                                </p>
                                <p style={{ color: '#92400e', margin: 0, whiteSpace: 'pre-wrap' }}>
                                    {alumno.datos_medicos}
                                </p>
                            </div>
                        )}

                        {alumno.alergias && (
                            <div>
                                <p style={{ color: '#92400e', fontSize: '0.875rem', fontWeight: '500', margin: '0 0 0.5rem 0' }}>
                                    Alergias
                                </p>
                                <p style={{ color: '#92400e', margin: 0, whiteSpace: 'pre-wrap' }}>
                                    {alumno.alergias}
                                </p>
                            </div>
                        )}
                    </div>
                )}

                {/* Tutores */}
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
                        marginBottom: '1.5rem',
                        color: '#1f2937',
                    }}>
                        👨‍👩‍👧 Tutores ({alumno.tutores.length})
                    </h3>

                    {alumno.tutores.length > 0 ? (
                        <div style={{
                            display: 'grid',
                            gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))',
                            gap: '1rem',
                        }}>
                            {alumno.tutores.map(tutor => (
                                <div
                                    key={tutor.id}
                                    style={{
                                        backgroundColor: '#f9fafb',
                                        padding: '1rem',
                                        borderRadius: '0.375rem',
                                        border: '1px solid #e5e7eb',
                                    }}
                                >
                                    <p style={{
                                        fontSize: '1rem',
                                        fontWeight: '600',
                                        color: '#1f2937',
                                        margin: '0 0 0.5rem 0',
                                    }}>
                                        {tutor.nombre} {tutor.apellido}
                                    </p>
                                    <p style={{ color: '#6b7280', margin: '0.25rem 0', fontSize: '0.875rem' }}>
                                        <strong>Vínculo:</strong> {tutor.vinculo}
                                    </p>
                                    <p style={{ color: '#6b7280', margin: '0.25rem 0', fontSize: '0.875rem' }}>
                                        <strong>DNI:</strong> {tutor.dni}
                                    </p>
                                    <p style={{ color: '#6b7280', margin: '0.25rem 0', fontSize: '0.875rem' }}>
                                        <strong>Teléfono:</strong> {tutor.telefono || '-'}
                                    </p>
                                    <p style={{ color: '#6b7280', margin: '0.25rem 0', fontSize: '0.875rem' }}>
                                        <strong>Email:</strong> {tutor.email_personal || '-'}
                                    </p>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <p style={{ color: '#6b7280', margin: 0 }}>
                            No hay tutores asignados.
                        </p>
                    )}
                </div>

                {/* Inscripciones */}
                {alumno.inscripciones && alumno.inscripciones.length > 0 && (
                    <div style={{
                        backgroundColor: 'white',
                        padding: '2rem',
                        borderRadius: '0.5rem',
                        boxShadow: '0 1px 3px rgba(0, 0, 0, 0.1)',
                    }}>
                        <h3 style={{
                            fontSize: '1.25rem',
                            fontWeight: 'bold',
                            marginBottom: '1.5rem',
                            color: '#1f2937',
                        }}>
                            📚 Inscripciones
                        </h3>

                        <div style={{ overflowX: 'auto' }}>
                            <table style={{
                                width: '100%',
                                borderCollapse: 'collapse',
                                minWidth: '500px',
                            }}>
                                <thead>
                                    <tr style={{ backgroundColor: '#f3f4f6', borderBottom: '1px solid #e5e7eb' }}>
                                        <th style={{ padding: '0.75rem', textAlign: 'left', fontWeight: '600', color: '#374151' }}>
                                            Ciclo Lectivo
                                        </th>
                                        <th style={{ padding: '0.75rem', textAlign: 'left', fontWeight: '600', color: '#374151' }}>
                                            Sección
                                        </th>
                                        <th style={{ padding: '0.75rem', textAlign: 'left', fontWeight: '600', color: '#374151' }}>
                                            Estado
                                        </th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {alumno.inscripciones.map(inscripcion => (
                                        <tr key={inscripcion.id} style={{ borderBottom: '1px solid #e5e7eb' }}>
                                            <td style={{ padding: '0.75rem', color: '#374151' }}>
                                                {inscripcion.seccion.ciclo_lectivo.anio}
                                            </td>
                                            <td style={{ padding: '0.75rem', color: '#374151' }}>
                                                Grado {inscripcion.seccion.grado} - División {inscripcion.seccion.division.toUpperCase()}
                                            </td>
                                            <td style={{ padding: '0.75rem' }}>
                                                <span style={{
                                                    backgroundColor: inscripcion.estado === 'activa' ? '#dcfce7' : '#fee2e2',
                                                    color: inscripcion.estado === 'activa' ? '#166534' : '#991b1b',
                                                    padding: '0.25rem 0.75rem',
                                                    borderRadius: '0.25rem',
                                                    fontSize: '0.875rem',
                                                }}>
                                                    {inscripcion.estado.charAt(0).toUpperCase() + inscripcion.estado.slice(1)}
                                                </span>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                )}
            </main>
        </div>
    );
}