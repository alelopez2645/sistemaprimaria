import { Link, router, usePage } from '@inertiajs/react';

export default function Index() {
    const { asistencias, personal, mes, personalIdFiltro } = usePage().props;

    const handleCambioMes = (e) => {
        router.get('/asistencia', { mes: e.target.value });
    };

    const handleCambioPersonal = (e) => {
        router.get('/asistencia', { 
            mes,
            personal_id: e.target.value || undefined 
        });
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
                        Historial de Asistencias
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
                        href="/asistencia/dashboard"
                        style={{
                            color: '#3b82f6',
                            textDecoration: 'none',
                        }}
                    >
                        📊 Dashboard
                    </Link>
                    <Link
                        href="/asistencia/crear"
                        style={{
                            color: '#3b82f6',
                            textDecoration: 'none',
                        }}
                    >
                        ➕ Registrar
                    </Link>
                </div>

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
                        marginBottom: '2rem',
                        color: '#1f2937',
                    }}>
                        Historial de Asistencias
                    </h2>

                    {/* Filtros */}
                    <div style={{
                        display: 'grid',
                        gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
                        gap: '1rem',
                        marginBottom: '2rem',
                        padding: '1.5rem',
                        backgroundColor: '#f3f4f6',
                        borderRadius: '0.375rem',
                    }}>
                        <div>
                            <label style={{
                                display: 'block',
                                marginBottom: '0.5rem',
                                fontWeight: '500',
                                color: '#374151',
                            }}>
                                Mes:
                            </label>
                            <input
                                type="month"
                                value={mes}
                                onChange={handleCambioMes}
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
                            <label style={{
                                display: 'block',
                                marginBottom: '0.5rem',
                                fontWeight: '500',
                                color: '#374151',
                            }}>
                                Personal:
                            </label>
                            <select
                                value={personalIdFiltro || ''}
                                onChange={handleCambioPersonal}
                                style={{
                                    width: '100%',
                                    padding: '0.5rem',
                                    border: '1px solid #d1d5db',
                                    borderRadius: '0.375rem',
                                    boxSizing: 'border-box',
                                }}
                            >
                                <option value="">Todos</option>
                                {personal.map(p => (
                                    <option key={p.id} value={p.id}>
                                        {p.nombre} {p.apellido}
                                    </option>
                                ))}
                            </select>
                        </div>
                    </div>

                    {/* Tabla */}
                    <div style={{ overflowX: 'auto' }}>
                        <table style={{
                            width: '100%',
                            borderCollapse: 'collapse',
                            minWidth: '600px',
                        }}>
                            <thead>
                                <tr style={{ backgroundColor: '#f3f4f6', borderBottom: '2px solid #e5e7eb' }}>
                                    <th style={{ padding: '1rem', textAlign: 'left', fontWeight: '600', color: '#374151' }}>
                                        Fecha
                                    </th>
                                    <th style={{ padding: '1rem', textAlign: 'left', fontWeight: '600', color: '#374151' }}>
                                        Nombre
                                    </th>
                                    <th style={{ padding: '1rem', textAlign: 'left', fontWeight: '600', color: '#374151' }}>
                                        Tipo
                                    </th>
                                    <th style={{ padding: '1rem', textAlign: 'left', fontWeight: '600', color: '#374151' }}>
                                        Estado
                                    </th>
                                    <th style={{ padding: '1rem', textAlign: 'left', fontWeight: '600', color: '#374151' }}>
                                        Acciones
                                    </th>
                                </tr>
                            </thead>
                            <tbody>
                                {asistencias.data.map((asistencia) => {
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
                                            <td style={{ padding: '1rem', color: '#374151' }}>
                                                {asistencia.personal.nombre} {asistencia.personal.apellido}
                                            </td>
                                            <td style={{ padding: '1rem', color: '#374151' }}>
                                                <span style={{
                                                    backgroundColor: asistencia.personal.tipo === 'docente' ? '#dbeafe' : '#fef3c7',
                                                    color: asistencia.personal.tipo === 'docente' ? '#1e40af' : '#92400e',
                                                    padding: '0.25rem 0.75rem',
                                                    borderRadius: '0.25rem',
                                                    fontSize: '0.875rem',
                                                }}>
                                                    {asistencia.personal.tipo === 'docente' ? 'Docente' : 'No Docente'}
                                                </span>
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
                                            <td style={{ padding: '1rem' }}>
                                                <Link
                                                    href={`/asistencia/reporte/${asistencia.personal.id}`}
                                                    style={{
                                                        backgroundColor: '#3b82f6',
                                                        color: 'white',
                                                        padding: '0.25rem 0.75rem',
                                                        borderRadius: '0.25rem',
                                                        textDecoration: 'none',
                                                        fontSize: '0.875rem',
                                                    }}
                                                >
                                                    Ver Reporte
                                                </Link>
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>

                    {asistencias.data.length === 0 && (
                        <div style={{
                            padding: '2rem',
                            textAlign: 'center',
                            color: '#6b7280',
                        }}>
                            <p>No hay registros de asistencia para el filtro seleccionado.</p>
                        </div>
                    )}

                    {/* Paginación */}
                    {asistencias.links && (
                        <div style={{
                            marginTop: '2rem',
                            textAlign: 'center',
                            fontSize: '0.875rem',
                            color: '#6b7280',
                        }}>
                            {asistencias.to} de {asistencias.total} registros
                        </div>
                    )}
                </div>
            </main>
        </div>
    );
}