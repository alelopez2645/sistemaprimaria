import { Link, usePage } from '@inertiajs/react';
import Layout from '../../Components/Layout';

export default function Dashboard() {
    const { secciones, alertas, umbral, fecha_hoy } = usePage().props;

    const seccionesCompletas   = secciones?.filter(s => s.completo) || [];
    const seccionesPendientes  = secciones?.filter(s => !s.completo) || [];

    return (
        <Layout titulo="Asistencia Alumnos">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem', flexWrap: 'wrap', gap: '0.5rem' }}>
                <div>
                    <h2 style={{ margin: '0 0 0.25rem', fontSize: '1.25rem', fontWeight: '700', color: '#1f2937' }}>Dashboard de Asistencia</h2>
                    <p style={{ margin: 0, fontSize: '0.875rem', color: '#9ca3af' }}>
                        {new Date(fecha_hoy + 'T12:00:00').toLocaleDateString('es-AR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
                    </p>
                </div>
                <Link href="/asistencia-alumnos/crear" style={{ backgroundColor: '#2563eb', color: 'white', padding: '0.5rem 1.25rem', borderRadius: '0.5rem', textDecoration: 'none', fontWeight: '600', fontSize: '0.875rem' }}>
                    + Registrar asistencia
                </Link>
            </div>

            {/* KPIs */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))', gap: '1rem', marginBottom: '1.5rem' }}>
                {[
                    { label: 'Secciones totales',    valor: secciones?.length || 0,        color: '#3b82f6' },
                    { label: 'Con asistencia cargada', valor: seccionesCompletas.length,   color: '#16a34a' },
                    { label: 'Pendientes hoy',         valor: seccionesPendientes.length,  color: seccionesPendientes.length > 0 ? '#f59e0b' : '#16a34a' },
                    { label: `Alertas (>${umbral}%)`,  valor: alertas?.length || 0,        color: alertas?.length > 0 ? '#dc2626' : '#16a34a' },
                ].map(k => (
                    <div key={k.label} style={{ backgroundColor: 'white', borderRadius: '0.75rem', padding: '1.25rem', boxShadow: '0 1px 4px rgba(0,0,0,0.06)', borderLeft: `4px solid ${k.color}` }}>
                        <p style={{ margin: '0 0 0.25rem', fontSize: '0.7rem', color: '#9ca3af', textTransform: 'uppercase', fontWeight: '700', letterSpacing: '0.05em' }}>{k.label}</p>
                        <p style={{ margin: 0, fontSize: '2rem', fontWeight: '800', color: k.color }}>{k.valor}</p>
                    </div>
                ))}
            </div>

            {/* Alertas de inasistencias */}
            {alertas?.length > 0 && (
                <div style={{ backgroundColor: '#fff7ed', border: '1px solid #fed7aa', borderRadius: '0.75rem', padding: '1.25rem', marginBottom: '1.5rem' }}>
                    <p style={{ margin: '0 0 0.875rem', fontWeight: '700', color: '#9a3412', fontSize: '0.9375rem' }}>
                        ⚠️ Alumnos que superaron el {umbral}% de inasistencias
                    </p>
                    <div style={{ display: 'grid', gap: '0.5rem' }}>
                        {alertas.map(a => (
                            <div key={a.alumno_id} style={{ backgroundColor: 'white', borderRadius: '0.5rem', padding: '0.75rem 1rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', border: '1px solid #fed7aa' }}>
                                <div>
                                    <span style={{ fontWeight: '600', color: '#111827', fontSize: '0.875rem' }}>{a.apellido}, {a.nombre}</span>
                                    <span style={{ marginLeft: '0.75rem', fontSize: '0.75rem', color: '#6b7280' }}>{a.seccion}</span>
                                </div>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                                    <span style={{ backgroundColor: '#fee2e2', color: '#991b1b', padding: '0.25rem 0.625rem', borderRadius: '0.375rem', fontWeight: '800', fontSize: '0.875rem' }}>
                                        {a.porcentaje}%
                                    </span>
                                    <Link href={`/asistencia-alumnos/reporte/${a.alumno_id}`} style={{ color: '#2563eb', fontSize: '0.8125rem', textDecoration: 'none', fontWeight: '500' }}>
                                        Ver reporte →
                                    </Link>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {/* Estado de secciones */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.25rem' }}>

                {/* Pendientes */}
                <div style={{ backgroundColor: 'white', borderRadius: '0.75rem', boxShadow: '0 1px 4px rgba(0,0,0,0.07)', overflow: 'hidden' }}>
                    <div style={{ padding: '1rem 1.25rem', backgroundColor: '#fff7ed', borderBottom: '1px solid #fed7aa' }}>
                        <p style={{ margin: 0, fontWeight: '700', color: '#9a3412', fontSize: '0.875rem' }}>
                            📋 Pendientes ({seccionesPendientes.length})
                        </p>
                    </div>
                    {seccionesPendientes.map(s => (
                        <div key={s.id} style={{ padding: '0.875rem 1.25rem', borderBottom: '1px solid #f9fafb', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <div>
                                <p style={{ margin: '0 0 0.125rem', fontWeight: '600', fontSize: '0.875rem', color: '#111827' }}>
                                    {s.grado}° {s.division} — {s.turno}
                                </p>
                                <p style={{ margin: 0, fontSize: '0.75rem', color: '#9ca3af' }}>
                                    {s.cargados}/{s.total} alumnos registrados
                                </p>
                            </div>
                            <Link href={`/asistencia-alumnos/crear?seccion_id=${s.id}`}
                                style={{ backgroundColor: '#2563eb', color: 'white', padding: '0.25rem 0.75rem', borderRadius: '0.375rem', textDecoration: 'none', fontSize: '0.75rem', fontWeight: '600' }}>
                                Registrar
                            </Link>
                        </div>
                    ))}
                    {seccionesPendientes.length === 0 && (
                        <div style={{ padding: '1.5rem', textAlign: 'center', color: '#9ca3af', fontSize: '0.875rem' }}>
                            ✅ Todas al dia
                        </div>
                    )}
                </div>

                {/* Completas */}
                <div style={{ backgroundColor: 'white', borderRadius: '0.75rem', boxShadow: '0 1px 4px rgba(0,0,0,0.07)', overflow: 'hidden' }}>
                    <div style={{ padding: '1rem 1.25rem', backgroundColor: '#f0fdf4', borderBottom: '1px solid #bbf7d0' }}>
                        <p style={{ margin: 0, fontWeight: '700', color: '#166534', fontSize: '0.875rem' }}>
                            ✅ Completadas ({seccionesCompletas.length})
                        </p>
                    </div>
                    {seccionesCompletas.map(s => (
                        <div key={s.id} style={{ padding: '0.875rem 1.25rem', borderBottom: '1px solid #f9fafb', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <div>
                                <p style={{ margin: '0 0 0.125rem', fontWeight: '600', fontSize: '0.875rem', color: '#111827' }}>
                                    {s.grado}° {s.division} — {s.turno}
                                </p>
                                <p style={{ margin: 0, fontSize: '0.75rem', color: '#9ca3af' }}>
                                    {s.total} alumnos registrados
                                </p>
                            </div>
                            <Link href={`/asistencia-alumnos?seccion_id=${s.id}`}
                                style={{ backgroundColor: '#dcfce7', color: '#166534', padding: '0.25rem 0.75rem', borderRadius: '0.375rem', textDecoration: 'none', fontSize: '0.75rem', fontWeight: '600' }}>
                                Ver
                            </Link>
                        </div>
                    ))}
                    {seccionesCompletas.length === 0 && (
                        <div style={{ padding: '1.5rem', textAlign: 'center', color: '#9ca3af', fontSize: '0.875rem' }}>
                            Ninguna completada aun
                        </div>
                    )}
                </div>
            </div>
        </Layout>
    );
}
