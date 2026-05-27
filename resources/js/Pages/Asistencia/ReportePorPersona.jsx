import { Link, router, usePage } from '@inertiajs/react';

export default function ReportePorPersona() {
    const { personal, asistenciasDelMes, mes, estadisticas } = usePage().props;

    const handleCambioMes = (e) => {
        router.get(`/asistencia/reporte/${personal.id}`, { mes: e.target.value });
    };

    const estadosColores = {
        presente: { bg: '#dcfce7', color: '#166534' },
        ausente: { bg: '#fee2e2', color: '#991b1b' },
        licencia_con_goce: { bg: '#dbeafe', color: '#1e40af' },
        licencia_sin_goce: { bg: '#ede9fe', color: '#5b21b6' },
        articulo_medico: { bg: '#fef3c7', color: '#92400e' },
        franco: { bg: '#e0e7ff', color: '#3730a3' },
        paro: { bg: '#fecaca', color: '#7f1d1d' },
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
                        Reporte de Asistencia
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
                <Link
                    href="/asistencia/dashboard"
                    style={{
                        color: '#3b82f6',
                        textDecoration: 'none',
                        marginBottom: '1rem',
                        display: 'inline-block',
                    }}
                >
                    ← Volver al Dashboard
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
                                <strong>Rol:</strong> {personal.usuario.role.nombre}
                            </p>
                        </div>
                        <div>
                            <label style={{
                                display: 'block',
                                marginBottom: '0.5rem',
                                fontWeight: '500',
                                color: '#374151',
                            }}>
                                Seleccionar Mes:
                            </label>
                            <input
                                type="month"
                                value={mes}
                                onChange={handleCambioMes}
                                style={{
                                    padding: '0.5rem',
                                    border: '1px solid #d1d5db',
                                    borderRadius: '0.375rem',
                                    fontSize: '1rem',
                                }}
                            />
                        </div>
                    </div>

                    {/* Estadísticas */}
                    <div style={{
                        display: 'grid',
                        gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
                        gap: '1rem',
                        padding: '1.5rem',
                        backgroundColor: '#f9fafb',
                        borderRadius: '0.375rem',
                    }}>
                        <div style={{ textAlign: 'center' }}>
                            <p style={{ margin: '0 0 0.5rem 0', color: '#6b7280', fontSize: '0.875rem' }}>
                                Total de Días
                            </p>
                            <p style={{ margin: 0, fontSize: '1.875rem', fontWeight: 'bold', color: '#1f2937' }}>
                                {estadisticas.totalDias}
                            </p>
                        </div>

                        <div style={{ textAlign: 'center' }}>
                            <p style={{ margin: '0 0 0.5rem 0', color: '#6b7280', fontSize: '0.875rem' }}>
                                Presente
                            </p>
                            <p style={{ margin: 0, fontSize: '1.875rem', fontWeight: 'bold', color: '#10b981' }}>
                                {estadisticas.presenteDias}
                            </p>
                        </div>

                        <div style={{ textAlign: 'center' }}>
                            <p style={{ margin: '0 0 0.5rem 0', color: '#6b7280', fontSize: '0.875rem' }}>
                                Ausente
                            </p>
                            <p style={{ margin: 0, fontSize: '1.875rem', fontWeight: 'bold', color: '#ef4444' }}>
                                {estadisticas.ausenteDias}
                            </p>
                        </div>

                        <div style={{ textAlign: 'center' }}>
                            <p style={{ margin: '0 0 0.5rem 0', color: '#6b7280', fontSize: '0.875rem' }}>
                                % Asistencia
                            </p>
                            <p style={{
                                margin: 0,
                                fontSize: '1.875rem',
                                fontWeight: 'bold',
                                color: estadisticas.porcentajeAsistencia >= 90 ? '#10b981' : 
                                       estadisticas.porcentajeAsistencia >= 75 ? '#f59e0b' : '#ef4444'
                            }}>
                                {estadisticas.porcentajeAsistencia}%
                            </p>
                        </div>
                    </div>
                </div>

                {/* Tabla de Detalles */}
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
                        Detalle de Asistencias
                    </h3>

                    {asistenciasDelMes.length > 0 ? (
                        <div style={{ overflowX: 'auto' }}>
                            <table style={{
                                width: '100%',
                                borderCollapse: 'collapse',
                                minWidth: '500px',
                            }}>
                                <thead>
                                    <tr style={{ backgroundColor: '#f3f4f6', borderBottom: '2px solid #e5e7eb' }}>
                                        <th style={{ padding: '1rem', textAlign: 'left', fontWeight: '600', color: '#374151' }}>
                                            Fecha
                                        </th>
                                        <th style={{ padding: '1rem', textAlign: 'left', fontWeight: '600', color: '#374151' }}>
                                            Estado
                                        </th>
                                        <th style={{ padding: '1rem', textAlign: 'left', fontWeight: '600', color: '#374151' }}>
                                            Observación
                                        </th>
                                        <th style={{ padding: '1rem', textAlign: 'left', fontWeight: '600', color: '#374151' }}>
                                            Registrado Por
                                        </th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {asistenciasDelMes.map((asistencia) => {
                                        const estilos = estadosColores[asistencia.estado] || {};
                                        return (
                                            <tr
                                                key={asistencia.id}
                                                style={{ borderBottom: '1px solid #e5e7eb' }}
                                                onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#f9fafb'}
                                                onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
                                            >
                                                <td style={{ padding: '1rem', color: '#374151' }}>
                                                    {new Date(asistencia.fecha).toLocaleDateString('es-AR')}
                                                </td>
                                                <td style={{ padding: '1rem' }}>
                                                    <span style={{
                                                        backgroundColor: estilos.bg,
                                                        color: estilos.color,
                                                        padding: '0.25rem 0.75rem',
                                                        borderRadius: '0.25rem',
                                                        fontSize: '0.875rem',
                                                        fontWeight: '500',
                                                    }}>
                                                        {obtenerEtiqueta(asistencia.estado)}
                                                    </span>
                                                </td>
                                                <td style={{ padding: '1rem', color: '#6b7280', fontSize: '0.875rem' }}>
                                                    {asistencia.observacion || '-'}
                                                </td>
                                                <td style={{ padding: '1rem', color: '#6b7280', fontSize: '0.875rem' }}>
                                                    {asistencia.registrada_por ? '✓' : '-'}
                                                </td>
                                            </tr>
                                        );
                                    })}
                                </tbody>
                            </table>
                        </div>
                    ) : (
                        <div style={{
                            padding: '2rem',
                            textAlign: 'center',
                            color: '#6b7280',
                        }}>
                            <p>No hay registros de asistencia para el mes seleccionado.</p>
                        </div>
                    )}
                </div>
            </main>
        </div>
    );
}