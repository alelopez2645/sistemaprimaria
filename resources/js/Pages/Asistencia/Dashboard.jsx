import { Link, router, usePage } from '@inertiajs/react';

export default function Dashboard() {
    const { asistenciaHoy, totalPersonalActivo, totalRegistradoHoy, faltanRegistrar, hoy } = usePage().props;

    const estadosColores = {
        presente: { bg: '#dcfce7', color: '#166534', icono: '✓' },
        ausente: { bg: '#fee2e2', color: '#991b1b', icono: '✗' },
        licencia_con_goce: { bg: '#dbeafe', color: '#1e40af', icono: '📄' },
        licencia_sin_goce: { bg: '#ede9fe', color: '#5b21b6', icono: '📄' },
        articulo_medico: { bg: '#fef3c7', color: '#92400e', icono: '🏥' },
        franco: { bg: '#e0e7ff', color: '#3730a3', icono: '🏖' },
        paro: { bg: '#fecaca', color: '#7f1d1d', icono: '⛔' },
    };

    const obtenerEtiqueta = (estado) => {
        const mapa = {
            presente: 'Presente',
            ausente: 'Ausente',
            licencia_con_goce: 'Lic. c/goce',
            licencia_sin_goce: 'Lic. s/goce',
            articulo_medico: 'Art. Médico',
            franco: 'Franco',
            paro: 'Paro',
        };
        return mapa[estado] || estado;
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
                        Dashboard de Asistencia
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
            <main style={{ maxWidth: '1200px', margin: '0 auto', padding: '2rem' }}>
                <div style={{ display: 'flex', gap: '1rem', marginBottom: '2rem' }}>
                    <Link
                        href="/asistencia/crear"
                        style={{
                            backgroundColor: '#3b82f6',
                            color: 'white',
                            padding: '0.5rem 1rem',
                            borderRadius: '0.375rem',
                            textDecoration: 'none',
                            fontWeight: '500',
                        }}
                    >
                        ➕ Registrar Hoy
                    </Link>
                    <Link
                        href="/asistencia"
                        style={{
                            color: '#3b82f6',
                            textDecoration: 'none',
                        }}
                    >
                        📋 Ver Historial
                    </Link>
                </div>

                {/* Tarjeta de Resumen */}
                <div style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
                    gap: '1.5rem',
                    marginBottom: '2rem',
                }}>
                    <div style={{
                        backgroundColor: 'white',
                        padding: '1.5rem',
                        borderRadius: '0.5rem',
                        boxShadow: '0 1px 3px rgba(0, 0, 0, 0.1)',
                        borderLeft: '4px solid #3b82f6',
                    }}>
                        <p style={{ margin: '0 0 0.5rem 0', color: '#6b7280', fontSize: '0.875rem', fontWeight: '500' }}>
                            Total de Personal Activo
                        </p>
                        <p style={{ margin: 0, fontSize: '2rem', fontWeight: 'bold', color: '#1f2937' }}>
                            {totalPersonalActivo}
                        </p>
                    </div>

                    <div style={{
                        backgroundColor: 'white',
                        padding: '1.5rem',
                        borderRadius: '0.5rem',
                        boxShadow: '0 1px 3px rgba(0, 0, 0, 0.1)',
                        borderLeft: '4px solid #10b981',
                    }}>
                        <p style={{ margin: '0 0 0.5rem 0', color: '#6b7280', fontSize: '0.875rem', fontWeight: '500' }}>
                            Registrado Hoy
                        </p>
                        <p style={{ margin: 0, fontSize: '2rem', fontWeight: 'bold', color: '#1f2937' }}>
                            {totalRegistradoHoy}
                        </p>
                    </div>

                    <div style={{
                        backgroundColor: 'white',
                        padding: '1.5rem',
                        borderRadius: '0.5rem',
                        boxShadow: '0 1px 3px rgba(0, 0, 0, 0.1)',
                        borderLeft: '4px solid #ef4444',
                    }}>
                        <p style={{ margin: '0 0 0.5rem 0', color: '#6b7280', fontSize: '0.875rem', fontWeight: '500' }}>
                            Falta Registrar
                        </p>
                        <p style={{ margin: 0, fontSize: '2rem', fontWeight: 'bold', color: '#1f2937' }}>
                            {faltanRegistrar}
                        </p>
                    </div>
                </div>

                {/* Detalle por Estado */}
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
                        Asistencia de Hoy - {new Date(hoy).toLocaleDateString('es-AR')}
                    </h2>

                    <div style={{
                        display: 'grid',
                        gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
                        gap: '1.5rem',
                    }}>
                        {Object.entries(asistenciaHoy).map(([estado, registros]) => {
                            const estilos = estadosColores[estado] || {};
                            return (
                                <div
                                    key={estado}
                                    style={{
                                        backgroundColor: estilos.bg,
                                        padding: '1.5rem',
                                        borderRadius: '0.5rem',
                                        border: `2px solid ${estilos.color}`,
                                    }}
                                >
                                    <h3 style={{
                                        margin: '0 0 1rem 0',
                                        color: estilos.color,
                                        fontSize: '1.125rem',
                                        fontWeight: '600',
                                    }}>
                                        {estilos.icono} {obtenerEtiqueta(estado)} ({registros.length})
                                    </h3>

                                    <div style={{ maxHeight: '300px', overflowY: 'auto' }}>
                                        {registros.map((asistencia) => (
                                            <div
                                                key={asistencia.id}
                                                style={{
                                                    padding: '0.75rem',
                                                    borderBottom: '1px solid rgba(0, 0, 0, 0.1)',
                                                    color: estilos.color,
                                                    fontSize: '0.875rem',
                                                }}
                                            >
                                                <p style={{ margin: '0 0 0.25rem 0', fontWeight: '500' }}>
                                                    {asistencia.personal.nombre} {asistencia.personal.apellido}
                                                </p>
                                                <p style={{ margin: 0, opacity: 0.8 }}>
                                                    <code>{asistencia.personal.legajo}</code>
                                                </p>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            );
                        })}
                    </div>

                    {Object.keys(asistenciaHoy).length === 0 && (
                        <div style={{
                            padding: '2rem',
                            textAlign: 'center',
                            color: '#6b7280',
                        }}>
                            <p>No hay registros de asistencia para hoy.</p>
                            <Link
                                href="/asistencia/crear"
                                style={{
                                    backgroundColor: '#3b82f6',
                                    color: 'white',
                                    padding: '0.5rem 1rem',
                                    borderRadius: '0.375rem',
                                    textDecoration: 'none',
                                    fontWeight: '500',
                                    display: 'inline-block',
                                    marginTop: '1rem',
                                }}
                            >
                                Registrar Ahora
                            </Link>
                        </div>
                    )}
                </div>
            </main>
        </div>
    );
}