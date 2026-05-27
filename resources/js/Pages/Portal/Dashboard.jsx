import { Link, router, usePage } from '@inertiajs/react';
import { useState } from 'react';

export default function Dashboard() {
    const { tutor } = usePage().props;
    const [alumnoSeleccionado, setAlumnoSeleccionado] = useState(null);
    const [calificaciones, setCalificaciones] = useState(null);
    const [loadingCal, setLoadingCal] = useState(false);

    const handleVerCalificaciones = async (alumno) => {
        setAlumnoSeleccionado(alumno);
        setLoadingCal(true);
        try {
            const response = await fetch(`/portal-familias/alumno/${alumno.id}/calificaciones`);
            const data = await response.json();
            setCalificaciones(data.calificaciones);
        } catch (error) {
            console.error('Error:', error);
        }
        setLoadingCal(false);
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
            {/* Header */}
            <header style={{
                backgroundColor: '#667eea',
                color: 'white',
                padding: '1.5rem',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                boxShadow: '0 1px 3px rgba(0, 0, 0, 0.1)',
            }}>
                <div>
                    <h1 style={{ fontSize: '1.5rem', fontWeight: 'bold', margin: 0 }}>
                        👨‍👩‍👧 Portal de Familias
                    </h1>
                    <p style={{ margin: '0.5rem 0 0 0', fontSize: '0.875rem', opacity: 0.9 }}>
                        Bienvenido, {tutor.nombre}
                    </p>
                </div>
                <button
                    onClick={() => router.post('/portal-familias/logout')}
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
                    Cerrar sesión
                </button>
            </header>

            {/* Main Content */}
            <main style={{ maxWidth: '1400px', margin: '0 auto', padding: '2rem' }}>
                <h2 style={{
                    fontSize: '1.875rem',
                    fontWeight: 'bold',
                    marginBottom: '2rem',
                    color: '#1f2937',
                }}>
                    Mis Hijos
                </h2>

                {/* Grid de Alumnos */}
                <div style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))',
                    gap: '1.5rem',
                    marginBottom: '2rem',
                }}>
                    {tutor.alumnos.length > 0 ? (
                        tutor.alumnos.map((alumno) => {
                            const inscripcion = alumno.inscripciones[0];
                            return (
                                <div
                                    key={alumno.id}
                                    style={{
                                        backgroundColor: 'white',
                                        padding: '1.5rem',
                                        borderRadius: '0.5rem',
                                        boxShadow: '0 1px 3px rgba(0, 0, 0, 0.1)',
                                        border: '2px solid #e5e7eb',
                                        transition: 'all 0.2s',
                                        cursor: 'pointer',
                                    }}
                                    onMouseEnter={(e) => {
                                        e.currentTarget.style.borderColor = '#667eea';
                                        e.currentTarget.style.boxShadow = '0 4px 12px rgba(102, 126, 234, 0.2)';
                                    }}
                                    onMouseLeave={(e) => {
                                        e.currentTarget.style.borderColor = '#e5e7eb';
                                        e.currentTarget.style.boxShadow = '0 1px 3px rgba(0, 0, 0, 0.1)';
                                    }}
                                >
                                    <h3 style={{
                                        fontSize: '1.25rem',
                                        fontWeight: 'bold',
                                        margin: '0 0 0.5rem 0',
                                        color: '#1f2937',
                                    }}>
                                        📚 {alumno.nombre} {alumno.apellido}
                                    </h3>

                                    <div style={{
                                        backgroundColor: '#f9fafb',
                                        padding: '1rem',
                                        borderRadius: '0.375rem',
                                        marginBottom: '1rem',
                                    }}>
                                        <p style={{ color: '#6b7280', fontSize: '0.875rem', margin: '0.25rem 0' }}>
                                            <strong>Legajo:</strong> {alumno.legajo}
                                        </p>
                                        <p style={{ color: '#6b7280', fontSize: '0.875rem', margin: '0.25rem 0' }}>
                                            <strong>DNI:</strong> {alumno.dni}
                                        </p>
                                        {inscripcion && (
                                            <>
                                                <p style={{ color: '#6b7280', fontSize: '0.875rem', margin: '0.25rem 0' }}>
                                                    <strong>Sección:</strong> Grado {inscripcion.seccion.grado} - Div. {inscripcion.seccion.division.toUpperCase()}
                                                </p>
                                                <p style={{ color: '#6b7280', fontSize: '0.875rem', margin: '0.25rem 0' }}>
                                                    <strong>Ciclo Lectivo:</strong> {inscripcion.seccion.ciclo_lectivo.anio}
                                                </p>
                                            </>
                                        )}
                                    </div>

                                    <button
                                        onClick={() => handleVerCalificaciones(alumno)}
                                        style={{
                                            width: '100%',
                                            backgroundColor: '#667eea',
                                            color: 'white',
                                            padding: '0.75rem',
                                            borderRadius: '0.375rem',
                                            border: 'none',
                                            cursor: 'pointer',
                                            fontWeight: '500',
                                            marginBottom: '0.5rem',
                                        }}
                                    >
                                        📊 Ver Calificaciones
                                    </button>

                                    <button
                                        style={{
                                            width: '100%',
                                            backgroundColor: '#764ba2',
                                            color: 'white',
                                            padding: '0.75rem',
                                            borderRadius: '0.375rem',
                                            border: 'none',
                                            cursor: 'pointer',
                                            fontWeight: '500',
                                        }}
                                    >
                                        ✓ Ver Asistencias
                                    </button>
                                </div>
                            );
                        })
                    ) : (
                        <div style={{
                            backgroundColor: 'white',
                            padding: '2rem',
                            borderRadius: '0.5rem',
                            boxShadow: '0 1px 3px rgba(0, 0, 0, 0.1)',
                            textAlign: 'center',
                            color: '#6b7280',
                        }}>
                            <p>No tienes hijos asignados en el sistema.</p>
                        </div>
                    )}
                </div>

                {/* Panel de Calificaciones */}
                {alumnoSeleccionado && (
                    <div style={{
                        backgroundColor: 'white',
                        padding: '2rem',
                        borderRadius: '0.5rem',
                        boxShadow: '0 1px 3px rgba(0, 0, 0, 0.1)',
                    }}>
                        <div style={{
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'center',
                            marginBottom: '2rem',
                            paddingBottom: '1rem',
                            borderBottom: '1px solid #e5e7eb',
                        }}>
                            <h3 style={{
                                fontSize: '1.25rem',
                                fontWeight: 'bold',
                                margin: 0,
                                color: '#1f2937',
                            }}>
                                📊 Calificaciones de {alumnoSeleccionado.nombre} {alumnoSeleccionado.apellido}
                            </h3>
                            <button
                                onClick={() => {
                                    setAlumnoSeleccionado(null);
                                    setCalificaciones(null);
                                }}
                                style={{
                                    backgroundColor: '#ef4444',
                                    color: 'white',
                                    padding: '0.5rem 1rem',
                                    borderRadius: '0.375rem',
                                    border: 'none',
                                    cursor: 'pointer',
                                    fontSize: '0.875rem',
                                }}
                            >
                                Cerrar
                            </button>
                        </div>

                        {loadingCal ? (
                            <p style={{ textAlign: 'center', color: '#6b7280' }}>Cargando calificaciones...</p>
                        ) : calificaciones && Object.keys(calificaciones).length > 0 ? (
                            <div>
                                {Object.entries(calificaciones).map(([trimestre, cals]) => (
                                    <div key={trimestre} style={{ marginBottom: '2rem' }}>
                                        <h4 style={{
                                            fontSize: '1.125rem',
                                            fontWeight: '600',
                                            marginBottom: '1rem',
                                            color: '#374151',
                                            paddingBottom: '0.5rem',
                                            borderBottom: '2px solid #667eea',
                                        }}>
                                            Trimestre {trimestre}
                                        </h4>

                                        <div style={{
                                            display: 'grid',
                                            gridTemplateColumns: 'repeat(auto-fill, minmax(250px, 1fr))',
                                            gap: '1rem',
                                        }}>
                                            {cals.map((cal, idx) => (
                                                <div
                                                    key={idx}
                                                    style={{
                                                        backgroundColor: '#f9fafb',
                                                        padding: '1rem',
                                                        borderRadius: '0.375rem',
                                                        border: '1px solid #e5e7eb',
                                                    }}
                                                >
                                                    <p style={{
                                                        margin: '0 0 0.5rem 0',
                                                        fontWeight: '500',
                                                        color: '#1f2937',
                                                    }}>
                                                        {cal.materia.nombre}
                                                    </p>
                                                    <span style={{
                                                        backgroundColor: obtenerColorCalificacion(cal.calificacion),
                                                        color: 'white',
                                                        padding: '0.5rem 1rem',
                                                        borderRadius: '0.375rem',
                                                        fontWeight: 'bold',
                                                        fontSize: '1.25rem',
                                                        display: 'inline-block',
                                                    }}>
                                                        {cal.calificacion.toFixed(1)}
                                                    </span>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <p style={{ textAlign: 'center', color: '#6b7280' }}>
                                No hay calificaciones disponibles aún.
                            </p>
                        )}
                    </div>
                )}
            </main>
        </div>
    );
}