import { useState } from 'react';
import { Link, router, usePage } from '@inertiajs/react';

export default function Create() {
    const { personal, fecha: fechaInicial, asistenciasDelDia } = usePage().props;
    const [fecha, setFecha] = useState(fechaInicial);
    const [asistencias, setAsistencias] = useState(
        personal.map(p => ({
            personal_id: p.id,
            estado: asistenciasDelDia[p.id] || 'presente',
        }))
    );
    const [loading, setLoading] = useState(false);

    const handleEstadoChange = (personalId, nuevoEstado) => {
        setAsistencias(prev =>
            prev.map(a =>
                a.personal_id === personalId
                    ? { ...a, estado: nuevoEstado }
                    : a
            )
        );
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        setLoading(true);

        router.post('/asistencia', {
            fecha,
            asistencias,
        }, {
            onError: () => setLoading(false),
        });
    };

    const estadosDisponibles = [
        { valor: 'presente', etiqueta: 'Presente', color: '#10b981' },
        { valor: 'ausente', etiqueta: 'Ausente', color: '#ef4444' },
        { valor: 'licencia_con_goce', etiqueta: 'Licencia c/goce', color: '#3b82f6' },
        { valor: 'licencia_sin_goce', etiqueta: 'Licencia s/goce', color: '#8b5cf6' },
        { valor: 'articulo_medico', etiqueta: 'Art. Médico', color: '#f59e0b' },
        { valor: 'franco', etiqueta: 'Franco', color: '#6366f1' },
        { valor: 'paro', etiqueta: 'Paro', color: '#dc2626' },
    ];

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
                        Registrar Asistencia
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
                        href="/asistencia"
                        style={{
                            color: '#3b82f6',
                            textDecoration: 'none',
                        }}
                    >
                        📋 Historial
                    </Link>
                </div>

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
                        Registrar Asistencia
                    </h2>

                    {/* Selector de Fecha */}
                    <div style={{
                        marginBottom: '2rem',
                        padding: '1.5rem',
                        backgroundColor: '#eff6ff',
                        borderRadius: '0.375rem',
                        border: '1px solid #93c5fd',
                    }}>
                        <label style={{
                            display: 'block',
                            marginBottom: '0.5rem',
                            fontWeight: '600',
                            color: '#1e40af',
                        }}>
                            Selecciona la fecha:
                        </label>
                        <input
                            type="date"
                            value={fecha}
                            onChange={(e) => {
                                setFecha(e.target.value);
                                router.get('/asistencia/crear', { fecha: e.target.value });
                            }}
                            style={{
                                padding: '0.5rem',
                                border: '1px solid #d1d5db',
                                borderRadius: '0.375rem',
                                fontSize: '1rem',
                            }}
                        />
                    </div>

                    {/* Tabla de Asistencia */}
                    <form onSubmit={handleSubmit}>
                        <div style={{
                            overflowX: 'auto',
                            marginBottom: '2rem',
                        }}>
                            <table style={{
                                width: '100%',
                                borderCollapse: 'collapse',
                                minWidth: '700px',
                            }}>
                                <thead>
                                    <tr style={{ backgroundColor: '#f3f4f6', borderBottom: '2px solid #e5e7eb' }}>
                                        <th style={{ padding: '1rem', textAlign: 'left', fontWeight: '600', color: '#374151' }}>
                                            Legajo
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
                                    </tr>
                                </thead>
                                <tbody>
                                    {personal.map((p) => {
                                        const asistencia = asistencias.find(a => a.personal_id === p.id);
                                        const estadoActual = estadosDisponibles.find(e => e.valor === asistencia?.estado);

                                        return (
                                            <tr
                                                key={p.id}
                                                style={{
                                                    borderBottom: '1px solid #e5e7eb',
                                                }}
                                                onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#f9fafb'}
                                                onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
                                            >
                                                <td style={{ padding: '1rem', color: '#374151' }}>
                                                    <code style={{ backgroundColor: '#f3f4f6', padding: '0.25rem 0.5rem', fontSize: '0.875rem' }}>
                                                        {p.legajo}
                                                    </code>
                                                </td>
                                                <td style={{ padding: '1rem', color: '#374151' }}>
                                                    {p.nombre} {p.apellido}
                                                </td>
                                                <td style={{ padding: '1rem', color: '#374151' }}>
                                                    <span style={{
                                                        backgroundColor: p.tipo === 'docente' ? '#dbeafe' : '#fef3c7',
                                                        color: p.tipo === 'docente' ? '#1e40af' : '#92400e',
                                                        padding: '0.25rem 0.75rem',
                                                        borderRadius: '0.25rem',
                                                        fontSize: '0.875rem',
                                                    }}>
                                                        {p.tipo === 'docente' ? 'Docente' : 'No Docente'}
                                                    </span>
                                                </td>
                                                <td style={{ padding: '1rem' }}>
                                                    <select
                                                        value={asistencia?.estado || 'presente'}
                                                        onChange={(e) => handleEstadoChange(p.id, e.target.value)}
                                                        style={{
                                                            padding: '0.5rem',
                                                            border: '1px solid #d1d5db',
                                                            borderRadius: '0.375rem',
                                                            backgroundColor: estadoActual?.color,
                                                            color: 'white',
                                                            fontWeight: '500',
                                                            cursor: 'pointer',
                                                            minWidth: '150px',
                                                        }}
                                                    >
                                                        {estadosDisponibles.map(estado => (
                                                            <option
                                                                key={estado.valor}
                                                                value={estado.valor}
                                                                style={{ color: '#374151', backgroundColor: 'white' }}
                                                            >
                                                                {estado.etiqueta}
                                                            </option>
                                                        ))}
                                                    </select>
                                                </td>
                                            </tr>
                                        );
                                    })}
                                </tbody>
                            </table>
                        </div>

                        {/* Botones */}
                        <div style={{ display: 'flex', gap: '1rem' }}>
                            <button
                                type="submit"
                                disabled={loading}
                                style={{
                                    backgroundColor: loading ? '#9ca3af' : '#3b82f6',
                                    color: 'white',
                                    padding: '0.5rem 1.5rem',
                                    borderRadius: '0.375rem',
                                    border: 'none',
                                    cursor: loading ? 'not-allowed' : 'pointer',
                                    fontWeight: '500',
                                }}
                            >
                                {loading ? 'Guardando...' : '✓ Guardar Asistencia'}
                            </button>
                            <Link
                                href="/asistencia"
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
                                ✕ Cancelar
                            </Link>
                        </div>
                    </form>

                    {/* Resumen de Estados */}
                    <div style={{
                        marginTop: '2rem',
                        padding: '1rem',
                        backgroundColor: '#f9fafb',
                        borderRadius: '0.375rem',
                        borderTop: '1px solid #e5e7eb',
                    }}>
                        <p style={{ margin: '0 0 1rem 0', fontWeight: '600', color: '#374151' }}>
                            Leyenda de estados:
                        </p>
                        <div style={{
                            display: 'grid',
                            gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
                            gap: '1rem',
                        }}>
                            {estadosDisponibles.map(estado => (
                                <div key={estado.valor} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                    <div style={{
                                        width: '24px',
                                        height: '24px',
                                        backgroundColor: estado.color,
                                        borderRadius: '0.25rem',
                                    }} />
                                    <span style={{ color: '#374151', fontSize: '0.875rem' }}>
                                        {estado.etiqueta}
                                    </span>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </main>
        </div>
    );
}