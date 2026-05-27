import { Link, router, usePage } from '@inertiajs/react';

export default function Show() {
    const { boletin, calificaciones } = usePage().props;

    const obtenerColorPromedio = (promedio) => {
        if (promedio >= 9) return '#10b981';
        if (promedio >= 8) return '#3b82f6';
        if (promedio >= 7) return '#f59e0b';
        if (promedio >= 6) return '#ef4444';
        return '#7f1d1d';
    };

    const obtenerColorCalificacion = (cal) => {
        if (cal >= 9) return '#10b981';
        if (cal >= 8) return '#3b82f6';
        if (cal >= 7) return '#f59e0b';
        if (cal >= 6) return '#ef4444';
        return '#7f1d1d';
    };

    const obtenerColorConducta = (conducta) => {
        const colores = {
            excelente: '#10b981',
            muy_buena: '#3b82f6',
            buena: '#f59e0b',
            regular: '#ef4444',
            deficiente: '#7f1d1d',
        };
        return colores[conducta] || '#6b7280';
    };

    const obtenerEtiquetaConducta = (conducta) => {
        const etiquetas = {
            excelente: 'Excelente',
            muy_buena: 'Muy Buena',
            buena: 'Buena',
            regular: 'Regular',
            deficiente: 'Deficiente',
        };
        return etiquetas[conducta] || '-';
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
                        Boletín de Calificaciones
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

            <main style={{ maxWidth: '1000px', margin: '0 auto', padding: '2rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', marginBottom: '2rem' }}>
                    <Link
                        href="/boletines"
                        style={{
                            color: '#3b82f6',
                            textDecoration: 'none',
                        }}
                    >
                        ← Volver al listado
                    </Link>
                    <div style={{ display: 'flex', gap: '1rem' }}>
                        <Link
                            href={`/boletines/${boletin.id}/edit`}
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
                    </div>
                </div>

                {/* Encabezado del Boletín */}
                <div style={{
                    backgroundColor: 'white',
                    padding: '2rem',
                    borderRadius: '0.5rem',
                    boxShadow: '0 1px 3px rgba(0, 0, 0, 0.1)',
                    marginBottom: '2rem',
                }}>
                    <div style={{ textAlign: 'center', marginBottom: '2rem', borderBottom: '2px solid #e5e7eb', paddingBottom: '1.5rem' }}>
                        <h1 style={{ fontSize: '2rem', fontWeight: 'bold', margin: '0 0 0.5rem 0', color: '#1f2937' }}>
                            Boletín de Calificaciones
                        </h1>
                        <p style={{ color: '#6b7280', margin: 0 }}>
                            Trimestre {boletin.trimestre} - Ciclo Lectivo {boletin.seccion.ciclo_lectivo.anio}
                        </p>
                    </div>

                    {/* Datos del Alumno */}
                    <div style={{ marginBottom: '2rem' }}>
                        <h2 style={{ fontSize: '1.25rem', fontWeight: 'bold', marginBottom: '1rem', color: '#1f2937' }}>
                            Datos del Alumno
                        </h2>
                        <div style={{
                            display: 'grid',
                            gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
                            gap: '1rem',
                        }}>
                            <div>
                                <p style={{ color: '#6b7280', fontSize: '0.875rem', margin: '0 0 0.25rem 0', fontWeight: '500' }}>Nombre</p>
                                <p style={{ color: '#1f2937', margin: 0, fontSize: '1rem' }}>
                                    {boletin.alumno.nombre} {boletin.alumno.apellido}
                                </p>
                            </div>
                            <div>
                                <p style={{ color: '#6b7280', fontSize: '0.875rem', margin: '0 0 0.25rem 0', fontWeight: '500' }}>Legajo</p>
                                <p style={{ color: '#1f2937', margin: 0, fontSize: '1rem' }}>
                                    <code style={{ backgroundColor: '#f3f4f6', padding: '0.25rem 0.5rem' }}>{boletin.alumno.legajo}</code>
                                </p>
                            </div>
                            <div>
                                <p style={{ color: '#6b7280', fontSize: '0.875rem', margin: '0 0 0.25rem 0', fontWeight: '500' }}>Sección</p>
                                <p style={{ color: '#1f2937', margin: 0, fontSize: '1rem' }}>
                                    Grado {boletin.seccion.grado} - División {boletin.seccion.division.toUpperCase()}
                                </p>
                            </div>
                        </div>
                    </div>

                    {/* Resumen */}
                    <div style={{
                        display: 'grid',
                        gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
                        gap: '1rem',
                        padding: '1.5rem',
                        backgroundColor: '#f9fafb',
                        borderRadius: '0.375rem',
                        marginBottom: '2rem',
                    }}>
                        <div style={{ textAlign: 'center' }}>
                            <p style={{ color: '#6b7280', fontSize: '0.875rem', margin: '0 0 0.5rem 0', fontWeight: '500' }}>
                                Promedio General
                            </p>
                            <p style={{
                                margin: 0,
                                fontSize: '2rem',
                                fontWeight: 'bold',
                                color: obtenerColorPromedio(boletin.promedio_general),
                            }}>
                                {boletin.promedio_general ? boletin.promedio_general.toFixed(1) : '-'}
                            </p>
                        </div>
                        <div style={{ textAlign: 'center' }}>
                            <p style={{ color: '#6b7280', fontSize: '0.875rem', margin: '0 0 0.5rem 0', fontWeight: '500' }}>
                                Estado
                            </p>
                            <p style={{
                                margin: 0,
                                fontSize: '1.25rem',
                                fontWeight: 'bold',
                                color: boletin.aprobado ? '#166534' : '#991b1b',
                            }}>
                                {boletin.aprobado ? '✓ APROBADO' : '✗ DESAPROBADO'}
                            </p>
                        </div>
                        <div style={{ textAlign: 'center' }}>
                            <p style={{ color: '#6b7280', fontSize: '0.875rem', margin: '0 0 0.5rem 0', fontWeight: '500' }}>
                                Conducta
                            </p>
                            <p style={{
                                margin: 0,
                                fontSize: '1rem',
                                fontWeight: 'bold',
                                color: obtenerColorConducta(boletin.conducta),
                            }}>
                                {obtenerEtiquetaConducta(boletin.conducta)}
                            </p>
                        </div>
                    </div>

                    {/* Tabla de Calificaciones */}
                    <div style={{ marginBottom: '2rem' }}>
                        <h2 style={{ fontSize: '1.25rem', fontWeight: 'bold', marginBottom: '1rem', color: '#1f2937' }}>
                            Calificaciones por Materia
                        </h2>
                        <div style={{ overflowX: 'auto' }}>
                            <table style={{
                                width: '100%',
                                borderCollapse: 'collapse',
                                minWidth: '400px',
                            }}>
                                <thead>
                                    <tr style={{ backgroundColor: '#f3f4f6', borderBottom: '2px solid #e5e7eb' }}>
                                        <th style={{ padding: '0.75rem', textAlign: 'left', fontWeight: '600', color: '#374151' }}>
                                            Materia
                                        </th>
                                        <th style={{ padding: '0.75rem', textAlign: 'center', fontWeight: '600', color: '#374151' }}>
                                            Calificación
                                        </th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {calificaciones.map((cal, idx) => (
                                        <tr key={idx} style={{ borderBottom: '1px solid #e5e7eb' }}>
                                            <td style={{ padding: '0.75rem', color: '#374151' }}>
                                                {cal.materia.nombre}
                                            </td>
                                            <td style={{ padding: '0.75rem', textAlign: 'center' }}>
                                                <span style={{
                                                    backgroundColor: obtenerColorCalificacion(cal.calificacion),
                                                    color: 'white',
                                                    padding: '0.4rem 0.8rem',
                                                    borderRadius: '0.375rem',
                                                    fontWeight: 'bold',
                                                    fontSize: '0.875rem',
                                                }}>
                                                    {cal.calificacion.toFixed(1)}
                                                </span>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>

                    {/* Observaciones */}
                    {boletin.observaciones_generales && (
                        <div style={{ marginBottom: '2rem' }}>
                            <h2 style={{ fontSize: '1.25rem', fontWeight: 'bold', marginBottom: '1rem', color: '#1f2937' }}>
                                Observaciones Generales
                            </h2>
                            <div style={{
                                backgroundColor: '#eff6ff',
                                padding: '1rem',
                                borderRadius: '0.375rem',
                                border: '1px solid #bfdbfe',
                                color: '#1e40af',
                                whiteSpace: 'pre-wrap',
                            }}>
                                {boletin.observaciones_generales}
                            </div>
                        </div>
                    )}

                    {boletin.observaciones_conducta && (
                        <div>
                            <h2 style={{ fontSize: '1.25rem', fontWeight: 'bold', marginBottom: '1rem', color: '#1f2937' }}>
                                Observaciones de Conducta
                            </h2>
                            <div style={{
                                backgroundColor: '#fef3c7',
                                padding: '1rem',
                                borderRadius: '0.375rem',
                                border: '1px solid #fcd34d',
                                color: '#92400e',
                                whiteSpace: 'pre-wrap',
                            }}>
                                {boletin.observaciones_conducta}
                            </div>
                        </div>
                    )}
                </div>
            </main>
        </div>
    );
}