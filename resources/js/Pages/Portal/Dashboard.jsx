import { useEffect } from 'react';
import { Link, router, usePage } from '@inertiajs/react';

async function registrarFCM(config, endpoint) {
    try {
        if (!config?.projectId || !('serviceWorker' in navigator) || !('Notification' in window)) return;
        const permiso = await Notification.requestPermission();
        if (permiso !== 'granted') return;
        const swReg = await navigator.serviceWorker.register('/firebase-messaging-sw.js');
        if (swReg.active) swReg.active.postMessage({ type: 'FIREBASE_CONFIG', config });
        const { initializeApp }    = await import('https://www.gstatic.com/firebasejs/10.11.1/firebase-app.js');
        const { getMessaging, getToken } = await import('https://www.gstatic.com/firebasejs/10.11.1/firebase-messaging.js');
        const token = await getToken(getMessaging(initializeApp(config)), { vapidKey: config.vapidKey, serviceWorkerRegistration: swReg });
        if (token) {
            const csrf = document.cookie.match('XSRF-TOKEN=([^;]+)')?.[1];
            fetch(endpoint, { method: 'POST', headers: { 'Content-Type': 'application/json', 'X-XSRF-TOKEN': decodeURIComponent(csrf ?? '') }, body: JSON.stringify({ token, plataforma: 'web' }) }).catch(() => {});
        }
    } catch (e) { console.warn('FCM:', e.message); }
}

function NotifBadge({ count }) {
    if (!count || count === 0) return null;
    return (
        <span style={{ backgroundColor: '#ef4444', color: 'white', borderRadius: '9999px', minWidth: '20px', height: '20px', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.68rem', fontWeight: '700', padding: '0 5px' }}>
            {count > 99 ? '99+' : count}
        </span>
    );
}

export default function Dashboard() {
    const { tutor, comunicadosNoLeidos, mensajesNoLeidos, firebaseConfig } = usePage().props;

    useEffect(() => {
        if (firebaseConfig?.projectId) registrarFCM(firebaseConfig, '/portal-familias/fcm-token');
    }, [firebaseConfig]);

    const totalNoLeidos = (comunicadosNoLeidos ?? 0) + (mensajesNoLeidos ?? 0);

    const estadoBadge = (inscripcion) => inscripcion ? (
        <span style={{ display: 'inline-block', padding: '0.2rem 0.6rem', backgroundColor: inscripcion.estado === 'activa' ? '#dcfce7' : '#fef2f2', color: inscripcion.estado === 'activa' ? '#16a34a' : '#dc2626', borderRadius: '9999px', fontSize: '0.75rem', fontWeight: '600' }}>
            {inscripcion.estado === 'activa' ? '● Activa' : '○ Retirada'}
        </span>
    ) : null;

    return (
        <div style={{ minHeight: '100vh', backgroundColor: '#f3f4f6', fontFamily: 'system-ui, -apple-system, sans-serif' }}>

            {/* Header */}
            <header style={{ background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', color: 'white', padding: '1.25rem 2rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', boxShadow: '0 2px 8px rgba(0,0,0,0.15)' }}>
                <div>
                    <h1 style={{ fontSize: '1.5rem', fontWeight: '700', margin: 0 }}>👨‍👩‍👧 Portal de Familias</h1>
                    <p style={{ margin: '0.25rem 0 0', fontSize: '0.875rem', opacity: 0.9 }}>
                        Bienvenido/a, <strong>{tutor?.apellido}, {tutor?.nombre}</strong>
                        {totalNoLeidos > 0 && (
                            <span style={{ marginLeft: '0.5rem', backgroundColor: '#ef4444', padding: '0.1rem 0.5rem', borderRadius: '9999px', fontSize: '0.7rem', fontWeight: '700' }}>
                                {totalNoLeidos} pendiente{totalNoLeidos > 1 ? 's' : ''}
                            </span>
                        )}
                    </p>
                </div>
                <button onClick={() => router.post('/portal-familias/logout')} style={{ backgroundColor: 'rgba(255,255,255,0.15)', color: 'white', padding: '0.5rem 1.25rem', borderRadius: '0.5rem', border: '1px solid rgba(255,255,255,0.3)', cursor: 'pointer', fontWeight: '500', fontSize: '0.875rem' }}>
                    Cerrar sesión
                </button>
            </header>

            <main style={{ maxWidth: '960px', margin: '2rem auto', padding: '0 1.5rem' }}>

                {/* Accesos rápidos: Comunicados + Mensajes */}
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.875rem', marginBottom: '1.5rem' }}>
                    {[
                        { href: '/portal-familias/comunicados', icon: '📢', title: 'Comunicados', desc: 'Circulares y avisos', count: comunicadosNoLeidos, color: '#fef9c3', border: '#fde68a', text: '#92400e' },
                        { href: '/portal-familias/mensajes',    icon: '✉',  title: 'Mensajes',     desc: 'Con la escuela',   count: mensajesNoLeidos,    color: '#eff6ff', border: '#93c5fd', text: '#1d4ed8' },
                    ].map(({ href, icon, title, desc, count, color, border, text }) => (
                        <Link key={href} href={href} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', backgroundColor: count > 0 ? color : 'white', border: `1px solid ${count > 0 ? border : '#e5e7eb'}`, borderRadius: '0.75rem', padding: '0.875rem 1.25rem', textDecoration: 'none', boxShadow: '0 1px 3px rgba(0,0,0,0.06)' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                                <span style={{ fontSize: '1.375rem' }}>{icon}</span>
                                <div>
                                    <p style={{ margin: 0, fontWeight: '600', fontSize: '0.9rem', color: count > 0 ? text : '#111827' }}>{title}</p>
                                    <p style={{ margin: '0.1rem 0 0', fontSize: '0.75rem', color: '#6b7280' }}>{desc}</p>
                                </div>
                            </div>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                <NotifBadge count={count} />
                                <span style={{ fontSize: '1.125rem', color: '#9ca3af' }}>›</span>
                            </div>
                        </Link>
                    ))}
                </div>

                <h2 style={{ fontSize: '1.25rem', fontWeight: '700', color: '#1f2937', marginBottom: '1rem' }}>Mis hijos</h2>

                {tutor?.alumnos?.length > 0 ? (
                    <div style={{ display: 'grid', gap: '1.5rem' }}>
                        {tutor.alumnos.map((alumno) => {
                            const inscripcionActiva = alumno.inscripciones?.find(i => i.estado === 'activa');
                            return (
                                <div key={alumno.id} style={{ backgroundColor: 'white', borderRadius: '0.75rem', boxShadow: '0 1px 4px rgba(0,0,0,0.08)', border: '1px solid #e5e7eb', overflow: 'hidden' }}>
                                    {/* Card header */}
                                    <div style={{ background: 'linear-gradient(90deg, #667eea, #764ba2)', padding: '1rem 1.5rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                        <div>
                                            <h3 style={{ fontSize: '1.125rem', fontWeight: '700', color: 'white', margin: 0 }}>
                                                📚 {alumno.apellido}, {alumno.nombre}
                                            </h3>
                                            <p style={{ margin: '0.25rem 0 0', fontSize: '0.8rem', color: 'rgba(255,255,255,0.85)' }}>
                                                Legajo: {alumno.legajo} · DNI: {alumno.dni}
                                            </p>
                                        </div>
                                        {estadoBadge(inscripcionActiva)}
                                    </div>

                                    {/* Card body */}
                                    <div style={{ padding: '1.25rem 1.5rem' }}>
                                        {inscripcionActiva ? (
                                            <div style={{ backgroundColor: '#f8fafc', borderRadius: '0.5rem', padding: '0.875rem 1rem', marginBottom: '1.25rem', border: '1px solid #e2e8f0', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.5rem', fontSize: '0.875rem', color: '#4b5563' }}>
                                                <span><strong>Grado:</strong> {inscripcionActiva.seccion?.grado}° {inscripcionActiva.seccion?.division?.toUpperCase()}</span>
                                                <span><strong>Turno:</strong> {inscripcionActiva.seccion?.turno}</span>
                                                <span><strong>Ciclo:</strong> {inscripcionActiva.seccion?.ciclo_lectivo?.anio}</span>
                                                <span><strong>Inscripción:</strong> {new Date(inscripcionActiva.fecha_inscripcion).toLocaleDateString('es-AR')}</span>
                                            </div>
                                        ) : (
                                            <div style={{ backgroundColor: '#fef2f2', borderRadius: '0.5rem', padding: '0.75rem 1rem', marginBottom: '1.25rem', color: '#991b1b', fontSize: '0.875rem' }}>
                                                ⚠ Sin inscripción activa en el ciclo lectivo actual.
                                            </div>
                                        )}

                                        {/* 3 botones por alumno */}
                                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '0.625rem' }}>
                                            {[
                                                { href: `/portal-familias/alumno/${alumno.id}/calificaciones`, icon: '📊', label: 'Calificaciones', color: '#667eea', hover: '#5558d6' },
                                                { href: `/portal-familias/alumno/${alumno.id}/asistencias`,    icon: '✓',  label: 'Asistencias',   color: '#764ba2', hover: '#6b42a0' },
                                                { href: `/portal-familias/alumno/${alumno.id}/juegos`,         icon: '🎮', label: 'Juegos',         color: '#0f766e', hover: '#0d6b63' },
                                            ].map(({ href, icon, label, color, hover }) => (
                                                <Link key={label} href={href} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: '0.2rem', padding: '0.625rem 0.25rem', backgroundColor: color, color: 'white', borderRadius: '0.5rem', textDecoration: 'none', fontWeight: '600', fontSize: '0.775rem', textAlign: 'center', transition: 'background-color 0.2s' }}
                                                    onMouseEnter={e => e.currentTarget.style.backgroundColor = hover}
                                                    onMouseLeave={e => e.currentTarget.style.backgroundColor = color}
                                                >
                                                    <span style={{ fontSize: '1rem' }}>{icon}</span>{label}
                                                </Link>
                                            ))}
                                        </div>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                ) : (
                    <div style={{ backgroundColor: 'white', borderRadius: '0.75rem', padding: '3rem', textAlign: 'center', color: '#6b7280', boxShadow: '0 1px 4px rgba(0,0,0,0.08)' }}>
                        <p style={{ fontSize: '3rem', margin: '0 0 1rem' }}>👤</p>
                        <p style={{ fontSize: '1.125rem', fontWeight: '500' }}>No tenés hijos asignados en el sistema.</p>
                        <p style={{ fontSize: '0.875rem', marginTop: '0.5rem' }}>Contactá a la secretaría de la escuela para vincular tu cuenta.</p>
                    </div>
                )}
            </main>
        </div>
    );
}
