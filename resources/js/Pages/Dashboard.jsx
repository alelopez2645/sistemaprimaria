import { Link, router, usePage } from '@inertiajs/react';
import { useState, useEffect } from 'react';

export default function Dashboard() {
    const { user } = usePage().props;
    const flash = usePage().props.flash || {};
    const [notifNoLeidas, setNotifNoLeidas] = useState(0);

    const esAdmin = ['DIRECTOR', 'ADMIN_TI'].includes(user.role?.nombre);
    const esDocente = user.role?.nombre === 'DOCENTE';

    // Obtener cantidad de notificaciones no leídas
    useEffect(() => {
        fetch('/api/notificaciones/no-leidas')
            .then(r => r.json())
            .then(data => setNotifNoLeidas(data.cantidad || 0))
            .catch(() => {});
    }, []);

    const handleLogout = async () => {
        const response = await fetch('/logout', {
            method: 'POST',
            headers: {
                'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]')?.content,
            },
        });
        if (response.ok) window.location.href = '/';
    };

    const Tarjeta = ({ href, icono, titulo, descripcion, color, badge }) => (
        <Link href={href} style={{ textDecoration: 'none' }}>
            <div style={{
                backgroundColor: 'white',
                border: `1px solid #e5e7eb`,
                borderTop: `4px solid ${color}`,
                padding: '1.5rem',
                borderRadius: '0.5rem',
                boxShadow: '0 1px 3px rgba(0,0,0,0.06)',
                cursor: 'pointer',
                transition: 'box-shadow 0.15s, transform 0.15s',
                position: 'relative',
                height: '100%',
                boxSizing: 'border-box',
            }}
                onMouseEnter={e => { e.currentTarget.style.boxShadow = '0 4px 12px rgba(0,0,0,0.12)'; e.currentTarget.style.transform = 'translateY(-2px)'; }}
                onMouseLeave={e => { e.currentTarget.style.boxShadow = '0 1px 3px rgba(0,0,0,0.06)'; e.currentTarget.style.transform = 'translateY(0)'; }}
            >
                {badge > 0 && (
                    <span style={{ position: 'absolute', top: '1rem', right: '1rem', backgroundColor: '#ef4444', color: 'white', borderRadius: '9999px', minWidth: '22px', height: '22px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.7rem', fontWeight: '700', padding: '0 4px' }}>
                        {badge}
                    </span>
                )}
                <div style={{ fontSize: '2rem', marginBottom: '0.75rem' }}>{icono}</div>
                <h3 style={{ margin: '0 0 0.375rem', fontSize: '1rem', fontWeight: '700', color: '#111827' }}>{titulo}</h3>
                <p style={{ margin: 0, fontSize: '0.8125rem', color: '#6b7280', lineHeight: 1.5 }}>{descripcion}</p>
            </div>
        </Link>
    );

    const Seccion = ({ titulo, children }) => (
        <div style={{ marginBottom: '2.5rem' }}>
            <h2 style={{ fontSize: '0.75rem', fontWeight: '700', color: '#6b7280', textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: '1rem', paddingBottom: '0.5rem', borderBottom: '1px solid #e5e7eb' }}>
                {titulo}
            </h2>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: '1rem' }}>
                {children}
            </div>
        </div>
    );

    return (
        <div style={{ minHeight: '100vh', backgroundColor: '#f3f4f6', fontFamily: 'system-ui, -apple-system, sans-serif' }}>
            {/* Header */}
            <header style={{ backgroundColor: '#1f2937', color: 'white', padding: '1rem 1.5rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', boxShadow: '0 1px 4px rgba(0,0,0,0.3)' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                    <span style={{ fontSize: '1.5rem' }}>🎓</span>
                    <div>
                        <h1 style={{ fontSize: '1.125rem', fontWeight: 'bold', margin: 0 }}>Gestión Escolar</h1>
                        <p style={{ margin: 0, fontSize: '0.75rem', color: '#9ca3af' }}>Sistema de gestión integral</p>
                    </div>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '1.25rem' }}>
                    <div style={{ textAlign: 'right' }}>
                        <p style={{ margin: 0, fontSize: '0.875rem', fontWeight: '500' }}>{user.name}</p>
                        <p style={{ margin: 0, fontSize: '0.75rem', color: '#9ca3af' }}>{user.role?.nombre || 'Sin rol'}</p>
                    </div>
                    <button onClick={handleLogout} style={{ backgroundColor: '#ef4444', color: 'white', padding: '0.5rem 1rem', borderRadius: '0.375rem', border: 'none', cursor: 'pointer', fontWeight: '500', fontSize: '0.875rem' }}>
                        Salir
                    </button>
                </div>
            </header>

            <main style={{ maxWidth: '1280px', margin: '0 auto', padding: '2rem 1.5rem' }}>
                {flash.error && (
                    <div style={{ backgroundColor: '#fee2e2', color: '#991b1b', padding: '1rem', borderRadius: '0.375rem', marginBottom: '1.5rem' }}>
                        ⚠️ {flash.error}
                    </div>
                )}

                {/* Bienvenida */}
                <div style={{ backgroundColor: '#1e40af', color: 'white', padding: '1.5rem 2rem', borderRadius: '0.5rem', marginBottom: '2rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div>
                        <h2 style={{ margin: '0 0 0.25rem', fontSize: '1.375rem', fontWeight: 'bold' }}>Bienvenido, {user.name.split(' ')[0]} 👋</h2>
                        <p style={{ margin: 0, opacity: 0.85, fontSize: '0.875rem' }}>
                            {new Date().toLocaleDateString('es-AR', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
                        </p>
                    </div>
                    <div style={{ textAlign: 'right', opacity: 0.9 }}>
                        <p style={{ margin: '0 0 0.25rem', fontSize: '0.8rem' }}>Rol activo</p>
                        <p style={{ margin: 0, fontWeight: '700', fontSize: '1rem' }}>{user.role?.nombre || '—'}</p>
                    </div>
                </div>

                {/* ETAPA 1 — Personal */}
                <Seccion titulo="Gestión del Personal">
                    <Tarjeta href="/personal"           icono="👤" color="#3b82f6" titulo="Personal"      descripcion="Legajos, datos y situación de revista del personal docente y no docente." />
                    <Tarjeta href="/asistencia/dashboard" icono="📅" color="#10b981" titulo="Asistencia" descripcion="Registro y dashboard de asistencia diaria del personal." />
                    <Tarjeta href="/licencias"          icono="📋" color="#f59e0b" titulo="Licencias"     descripcion="Solicitudes de licencia con flujo de aprobación y adjuntos." />
                    <Tarjeta href="/notificaciones"     icono="🔔" color="#8b5cf6" titulo="Notificaciones" descripcion="Mensajes internos entre miembros del personal." badge={notifNoLeidas} />
                    <Tarjeta href="/documentos"         icono="🗂️"  color="#06b6d4" titulo="Documentos"   descripcion="Notas, expedientes, actas, circulares y resoluciones." />
                </Seccion>

                {/* ETAPA 2 — Académico (visible para todos excepto solo tutores) */}
                {!['TUTOR', 'ALUMNO'].includes(user.role?.nombre) && (
                    <Seccion titulo="Gestión Académica">
                        <Tarjeta href="/alumnos"        icono="🎒" color="#ec4899" titulo="Alumnos"        descripcion="Legajos de alumnos, datos personales y familiares." />
                        <Tarjeta href="/calificaciones" icono="📝" color="#f97316" titulo="Calificaciones" descripcion="Carga y consulta de notas por alumno y trimestre." />
                        <Tarjeta href="/boletines"      icono="📊" color="#84cc16" titulo="Boletines"      descripcion="Generación y visualización de boletines de calificaciones." />

                        {(esAdmin || user.role?.nombre === 'SECRETARIO') && (
                            <>
                                <Tarjeta href="/secciones"       icono="🏫" color="#0ea5e9" titulo="Secciones"   descripcion="Alta, modificación y baja de secciones, de 1° a 7° grado." />
                                <Tarjeta href="/horarios"        icono="⏰" color="#a855f7" titulo="Horarios"    descripcion="Agenda de clases: materia, docente, día y horario por sección." />
                                <Tarjeta href="/materias"        icono="📚" color="#eab308" titulo="Materias"    descripcion="Alta y edición de las materias que se dictan en la escuela." />
                                <Tarjeta href="/ciclos-lectivos" icono="🗓️" color="#14b8a6" titulo="Año Lectivo" descripcion="Selección, alta y cierre de ciclos lectivos y períodos." />
                            </>
                        )}
                        {esDocente && (
                            <Tarjeta href="/horarios/mi-horario" icono="⏰" color="#a855f7" titulo="Mi Horario" descripcion="Consultá tu horario semanal de clases." />
                        )}
                    </Seccion>
                )}

                {/* ETAPA 3 — Portal (solo admin/director) */}
                {(esAdmin || user.role?.nombre === 'SECRETARIO') && (
                    <Seccion titulo="Portal de Familias">
                        <Tarjeta href="/portal-familias/dashboard" icono="🏠" color="#64748b" titulo="Portal de Familias" descripcion="Acceso al portal de consulta para tutores y familias." />
                    </Seccion>
                )}

                {/* ETAPA 4 — Gamificación */}
                {(esAdmin || user.role?.nombre === 'SECRETARIO') && (
                    <Seccion titulo="Gamificación">
                        <Tarjeta href="/juegos/panel-director" icono="🎮" color="#6366f1" titulo="Juegos" descripcion="Gestioná los juegos didácticos habilitados en cada sección de la escuela." />
                    </Seccion>
                )}
                {esDocente && (
                    <Seccion titulo="Gamificación">
                        <Tarjeta href="/juegos/panel-docente" icono="🎮" color="#6366f1" titulo="Juegos" descripcion="Habilitá juegos didácticos para tu sección y consultá el progreso de tus alumnos." />
                    </Seccion>
                )}

                {/* Administración — solo DIRECTOR y ADMIN_TI */}
                {esAdmin && (
                    <Seccion titulo="Administración del Sistema">
                        <Tarjeta href="/backup"    icono="🗄️"  color="#374151" titulo="Backups"  descripcion="Realización de backups manuales y descarga de copias de seguridad." />
                        <Tarjeta href="/auditoria" icono="🔍" color="#374151" titulo="Auditoría" descripcion="Registro inmutable de todas las acciones realizadas en el sistema." />
                    </Seccion>
                )}
            </main>
        </div>
    );
}
