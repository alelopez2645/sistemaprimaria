import { Link, router, usePage } from '@inertiajs/react';
import { useState, useEffect } from 'react';

/**
 * Layout compartido para todas las paginas del sistema.
 * Incluye: header con nav, sidebar colapsable, flash messages.
 * Uso: <Layout titulo="Personal"><contenido/></Layout>
 */
export default function Layout({ titulo, children, volver }) {
    const { auth, flash } = usePage().props;
    const user = auth?.user;
    const [notif, setNotif] = useState(0);
    const [mensajes, setMensajes] = useState(0);
    const [menuAbierto, setMenuAbierto] = useState(false);

    // FIX: las líneas originales tenían sintaxis inválida (faltaba el '?')
    const esAdmin      = ['DIRECTOR', 'ADMIN_TI'].includes(user?.role?.nombre);
    const esSecretario = user?.role?.nombre === 'SECRETARIO';
    const esDocente    = user?.role?.nombre === 'DOCENTE';
    const esStaff      = !['TUTOR', 'ALUMNO'].includes(user?.role?.nombre);

    useEffect(() => {
        fetch('/api/notificaciones/no-leidas')
            .then(r => r.json())
            .then(d => setNotif(d.cantidad || 0))
            .catch(() => {});
    }, []);

    const logout = () => router.post('/logout');

    const NavLink = ({ href, icono, label, badge }) => {
        const activo = window.location.pathname.startsWith(href);
        return (
            <Link href={href} style={{
                display: 'flex', alignItems: 'center', gap: '0.5rem',
                padding: '0.5rem 0.75rem', borderRadius: '0.375rem',
                textDecoration: 'none', fontSize: '0.875rem', fontWeight: '500',
                color: activo ? '#1d4ed8' : '#374151',
                backgroundColor: activo ? '#eff6ff' : 'transparent',
                position: 'relative',
            }}>
                <span>{icono}</span>
                <span>{label}</span>
                {badge > 0 && (
                    <span style={{ marginLeft: 'auto', backgroundColor: '#ef4444', color: 'white', borderRadius: '9999px', minWidth: '18px', height: '18px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.65rem', fontWeight: '700', padding: '0 3px' }}>
                        {badge}
                    </span>
                )}
            </Link>
        );
    };

    const SectionLabel = ({ children: label }) => (
        <p style={{ fontSize: '0.65rem', fontWeight: '700', color: '#9ca3af', textTransform: 'uppercase', letterSpacing: '0.1em', margin: '0.75rem 0 0.25rem 0.75rem' }}>
            {label}
        </p>
    );

    return (
        <div style={{ minHeight: '100vh', backgroundColor: '#f3f4f6', fontFamily: 'system-ui, -apple-system, sans-serif', display: 'flex', flexDirection: 'column' }}>

            {/* Header */}
            <header style={{ backgroundColor: '#1f2937', color: 'white', padding: '0 1.5rem', height: '56px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', position: 'sticky', top: 0, zIndex: 100, boxShadow: '0 1px 4px rgba(0,0,0,0.4)' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                    <button onClick={() => setMenuAbierto(v => !v)} style={{ background: 'none', border: 'none', color: 'white', cursor: 'pointer', fontSize: '1.25rem', padding: '0.25rem' }}>
                        ☰
                    </button>
                    <Link href="/dashboard" style={{ textDecoration: 'none', color: 'white', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        <span style={{ fontSize: '1.25rem' }}>🎓</span>
                        <span style={{ fontWeight: '700', fontSize: '1rem' }}>Gestion Escolar</span>
                    </Link>
                    {titulo && (
                        <>
                            <span style={{ color: '#6b7280' }}>/</span>
                            <span style={{ fontSize: '0.875rem', color: '#d1d5db' }}>{titulo}</span>
                        </>
                    )}
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                    <Link href="/mensajes" style={{ textDecoration: 'none', color: 'white', position: 'relative' }}>
                        <span style={{ fontSize: '1.25rem' }}>✉</span>
                        {mensajes > 0 && (
                            <span style={{ position: 'absolute', top: '-6px', right: '-6px', backgroundColor: '#ef4444', color: 'white', borderRadius: '9999px', minWidth: '16px', height: '16px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.6rem', fontWeight: '700' }}>
                                {mensajes}
                            </span>
                        )}
                    </Link>
                    <Link href="/notificaciones" style={{ textDecoration: 'none', color: 'white', position: 'relative' }}>
                        <span style={{ fontSize: '1.25rem' }}>🔔</span>
                        {notif > 0 && (
                            <span style={{ position: 'absolute', top: '-6px', right: '-6px', backgroundColor: '#ef4444', color: 'white', borderRadius: '9999px', minWidth: '16px', height: '16px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.6rem', fontWeight: '700' }}>
                                {notif}
                            </span>
                        )}
                    </Link>
                    <Link href="/perfil" style={{ textDecoration: 'none', color: 'white', fontSize: '0.8125rem' }}>
                        <span style={{ fontWeight: '600' }}>{user?.name?.split(' ')[0]}</span>
                        <span style={{ color: '#9ca3af', marginLeft: '0.25rem', fontSize: '0.7rem' }}>({user?.role?.nombre})</span>
                    </Link>
                    <button onClick={logout} style={{ backgroundColor: '#dc2626', color: 'white', border: 'none', borderRadius: '0.375rem', padding: '0.375rem 0.75rem', cursor: 'pointer', fontSize: '0.8125rem', fontWeight: '500' }}>
                        Salir
                    </button>
                </div>
            </header>

            <div style={{ display: 'flex', flex: 1 }}>

                {/* Sidebar */}
                {menuAbierto && (
                    <aside style={{ width: '220px', backgroundColor: 'white', borderRight: '1px solid #e5e7eb', padding: '1rem 0.75rem', display: 'flex', flexDirection: 'column', gap: '0.25rem', flexShrink: 0, overflowY: 'auto' }}>

                        {/* Personal */}
                        <SectionLabel>Personal</SectionLabel>
                        <NavLink href="/personal"       icono="👤" label="Personal" />
                        <NavLink href="/asistencia"     icono="📅" label="Asistencia" />
                        <NavLink href="/licencias"      icono="📋" label="Licencias" />
                        <NavLink href="/notificaciones" icono="🔔" label="Notificaciones" badge={notif} />
                        <NavLink href="/documentos"     icono="🗂️"  label="Documentos" />

                        {/* Académico */}
                        {esStaff && (
                            <>
                                <SectionLabel>Académico</SectionLabel>
                                <NavLink href="/alumnos"                icono="🎒" label="Alumnos" />
                                <NavLink href="/calificaciones"         icono="📝" label="Calificaciones" />
                                <NavLink href="/boletines"              icono="📊" label="Boletines" />
                                <NavLink href="/asistencia-alumnos/dashboard" icono="✓" label="Asistencia alumnos" />
                            </>
                        )}

                        {/* Estructura académica: secciones, materias, año lectivo, horarios */}
                        {(esAdmin || esSecretario) && (
                            <>
                                <SectionLabel>Estructura académica</SectionLabel>
                                <NavLink href="/secciones"       icono="🏫" label="Secciones" />
                                <NavLink href="/materias"        icono="📚" label="Materias" />
                                <NavLink href="/ciclos-lectivos" icono="🗓️" label="Año lectivo" />
                                <NavLink href="/horarios"        icono="⏰" label="Horarios" />
                            </>
                        )}
                        {esDocente && (
                            <>
                                <SectionLabel>Estructura académica</SectionLabel>
                                <NavLink href="/horarios/mi-horario" icono="⏰" label="Mi horario" />
                            </>
                        )}

                        {/* Comunicados y mensajes */}
                        {esStaff && (
                            <>
                                <SectionLabel>Comunicación</SectionLabel>
                                <NavLink href="/comunicados" icono="📢" label="Comunicados" />
                                <NavLink href="/mensajes"    icono="✉"  label="Mensajes" />
                            </>
                        )}

                        {/* Juegos */}
                        {(esAdmin || esDocente) && (
                            <>
                                <SectionLabel>Juegos</SectionLabel>
                                {esAdmin   && <NavLink href="/juegos/panel-director" icono="🎮" label="Gestión de juegos" />}
                                {esDocente && <NavLink href="/juegos/panel-docente"  icono="🎮" label="Juegos didácticos" />}
                            </>
                        )}

                        {/* Reportes */}
                        {(esAdmin || esSecretario) && (
                            <>
                                <SectionLabel>Reportes</SectionLabel>
                                <NavLink href="/reportes/ausentismo" icono="📊" label="Ausentismo" />
                            </>
                        )}

                        {/* Sistema (solo admin) */}
                        {esAdmin && (
                            <>
                                <SectionLabel>Sistema</SectionLabel>
                                <NavLink href="/backup"    icono="🗄️"  label="Backups" />
                                <NavLink href="/auditoria" icono="🔍" label="Auditoría" />
                            </>
                        )}

                        <div style={{ marginTop: 'auto', paddingTop: '1rem', borderTop: '1px solid #e5e7eb' }}>
                            <NavLink href="/perfil" icono="⚙️" label="Mi perfil" />
                        </div>
                    </aside>
                )}

                {/* Contenido principal */}
                <main style={{ flex: 1, padding: '1.5rem', overflowX: 'auto' }}>

                    {volver && (
                        <Link href={volver} style={{ display: 'inline-flex', alignItems: 'center', gap: '0.375rem', color: '#6b7280', textDecoration: 'none', fontSize: '0.875rem', marginBottom: '1rem' }}>
                            ← Volver
                        </Link>
                    )}

                    {flash?.success && (
                        <div style={{ backgroundColor: '#dcfce7', color: '#166534', padding: '0.875rem 1rem', borderRadius: '0.5rem', marginBottom: '1.25rem', fontSize: '0.875rem', borderLeft: '4px solid #16a34a' }}>
                            ✅ {flash.success}
                        </div>
                    )}
                    {flash?.error && (
                        <div style={{ backgroundColor: '#fee2e2', color: '#991b1b', padding: '0.875rem 1rem', borderRadius: '0.5rem', marginBottom: '1.25rem', fontSize: '0.875rem', borderLeft: '4px solid #dc2626' }}>
                            ⚠️ {flash.error}
                        </div>
                    )}
                    {flash?.info && (
                        <div style={{ backgroundColor: '#eff6ff', color: '#1d4ed8', padding: '0.875rem 1rem', borderRadius: '0.5rem', marginBottom: '1.25rem', fontSize: '0.875rem', borderLeft: '4px solid #3b82f6' }}>
                            ℹ️ {flash.info}
                        </div>
                    )}

                    {children}
                </main>
            </div>
        </div>
    );
}