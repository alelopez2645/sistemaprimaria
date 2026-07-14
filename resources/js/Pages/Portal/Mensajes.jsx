import { useEffect, useState } from 'react';
import { Link, router, usePage } from '@inertiajs/react';

// ── FCM helper (inline, sin npm package) ─────────────────────────────────────
async function suscribirFCM(config, vapidKey, onToken) {
    try {
        if (!('serviceWorker' in navigator) || !('Notification' in window)) return;

        const permiso = await Notification.requestPermission();
        if (permiso !== 'granted') return;

        const swReg = await navigator.serviceWorker.register('/firebase-messaging-sw.js');

        // Pasar la config al SW vía postMessage antes de inicializar Firebase
        if (swReg.active) {
            swReg.active.postMessage({ type: 'FIREBASE_CONFIG', config });
        }

        // Cargar Firebase SDK dinámicamente
        const { initializeApp } = await import('https://www.gstatic.com/firebasejs/10.11.1/firebase-app.js');
        const { getMessaging, getToken } = await import('https://www.gstatic.com/firebasejs/10.11.1/firebase-messaging.js');

        const app       = initializeApp(config);
        const messaging = getMessaging(app);

        const token = await getToken(messaging, { vapidKey, serviceWorkerRegistration: swReg });
        if (token) onToken(token);
    } catch (err) {
        console.warn('FCM suscripción:', err.message);
    }
}

// ── Componente principal ──────────────────────────────────────────────────────
export default function Mensajes() {
    const { tutor, recibidos, enviados, alumnos, noLeidos, flash, firebaseConfig } = usePage().props;

    const [tab, setTab]         = useState('recibidos');
    const [asunto, setAsunto]   = useState('');
    const [contenido, setContenido] = useState('');
    const [alumnoId, setAlumnoId]   = useState('');
    const [enviando, setEnviando]   = useState(false);

    // ── Registrar token FCM al montar ─────────────────────────────────────────
    useEffect(() => {
        if (!firebaseConfig?.projectId) return;

        suscribirFCM(
            firebaseConfig,
            firebaseConfig.vapidKey,
            (token) => {
                fetch('/api/fcm-token', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json', 'X-XSRF-TOKEN': getCookie('XSRF-TOKEN') },
                    body: JSON.stringify({ token, plataforma: 'web' }),
                }).catch(() => {});
            }
        );
    }, [firebaseConfig]);

    const getCookie = (name) => {
        const m = document.cookie.match('(^|;)\\s*' + name + '\\s*=\\s*([^;]+)');
        return m ? decodeURIComponent(m[2]) : '';
    };

    const enviarMensaje = () => {
        if (!asunto.trim() || !contenido.trim()) return;
        setEnviando(true);
        router.post('/portal-familias/mensajes', { asunto, contenido, alumno_id: alumnoId }, {
            onFinish: () => { setEnviando(false); setAsunto(''); setContenido(''); setAlumnoId(''); setTab('recibidos'); },
        });
    };

    const marcarLeido = (id) => {
        router.post(`/portal-familias/mensajes/${id}/leido`, {}, { preserveState: true });
    };

    const tabStyle = (t) => ({
        padding: '0.625rem 1.25rem', border: 'none', cursor: 'pointer', fontSize: '0.875rem', fontWeight: '500',
        borderBottom: tab === t ? '2px solid white' : '2px solid transparent',
        color: tab === t ? 'white' : 'rgba(255,255,255,0.65)', background: 'none',
    });

    return (
        <div style={{ minHeight: '100vh', backgroundColor: '#f3f4f6', fontFamily: 'system-ui, -apple-system, sans-serif' }}>

            {/* ── Header ─── */}
            <header style={{
                background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                color: 'white', padding: '1.25rem 2rem',
                display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                boxShadow: '0 2px 8px rgba(0,0,0,0.15)',
            }}>
                <div>
                    <h1 style={{ fontSize: '1.375rem', fontWeight: '700', margin: 0 }}>✉ Mensajes con la escuela</h1>
                    <p style={{ margin: '0.25rem 0 0', fontSize: '0.875rem', opacity: 0.9 }}>
                        {tutor?.apellido}, {tutor?.nombre}
                        {noLeidos > 0 && (
                            <span style={{ marginLeft: '0.5rem', backgroundColor: '#ef4444', padding: '0.1rem 0.5rem', borderRadius: '9999px', fontSize: '0.7rem', fontWeight: '700' }}>
                                {noLeidos}
                            </span>
                        )}
                    </p>
                </div>
                <Link href="/portal-familias/dashboard" style={{ backgroundColor: 'rgba(255,255,255,0.15)', color: 'white', padding: '0.5rem 1.25rem', borderRadius: '0.5rem', border: '1px solid rgba(255,255,255,0.3)', textDecoration: 'none', fontWeight: '500', fontSize: '0.875rem' }}>
                    ← Mi panel
                </Link>
            </header>

            <main style={{ maxWidth: '760px', margin: '2rem auto', padding: '0 1.5rem' }}>

                {flash?.success && (
                    <div style={{ backgroundColor: '#dcfce7', border: '1px solid #86efac', borderRadius: '0.5rem', padding: '0.75rem 1rem', marginBottom: '1rem', color: '#166534', fontSize: '0.875rem' }}>
                        ✓ {flash.success}
                    </div>
                )}

                <div style={{ backgroundColor: 'white', borderRadius: '0.75rem', border: '1px solid #e5e7eb', overflow: 'hidden' }}>

                    {/* Tabs */}
                    <div style={{ display: 'flex', background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', padding: '0 0.5rem' }}>
                        {[
                            { k: 'recibidos', l: `📥 Recibidos ${noLeidos > 0 ? `(${noLeidos})` : ''}` },
                            { k: 'enviados',  l: '📤 Enviados' },
                            { k: 'nuevo',     l: '✏ Nuevo mensaje' },
                        ].map(({ k, l }) => (
                            <button key={k} style={tabStyle(k)} onClick={() => setTab(k)}>{l}</button>
                        ))}
                    </div>

                    {/* ── Recibidos ─── */}
                    {tab === 'recibidos' && (
                        (recibidos?.length ?? 0) === 0
                            ? <div style={{ padding: '2rem', textAlign: 'center', color: '#9ca3af', fontSize: '0.875rem' }}>No hay mensajes de la escuela todavía.</div>
                            : recibidos.map(m => (
                                <div key={m.id} style={{ padding: '0.875rem 1.25rem', borderBottom: '1px solid #f3f4f6', backgroundColor: !m.leido_at ? '#f0f9ff' : 'white' }}>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '0.5rem' }}>
                                        <div style={{ flex: 1 }}>
                                            <p style={{ margin: '0 0 0.2rem', fontSize: '0.875rem', fontWeight: !m.leido_at ? '700' : '500', color: '#111827' }}>
                                                {!m.leido_at && <span style={{ display: 'inline-block', width: '8px', height: '8px', backgroundColor: '#3b82f6', borderRadius: '50%', marginRight: '6px', verticalAlign: 'middle' }} />}
                                                {m.asunto}
                                            </p>
                                            <p style={{ margin: '0 0 0.5rem', fontSize: '0.75rem', color: '#6b7280' }}>
                                                De: {m.emisor?.personal?.apellido ?? m.emisor?.name} · {new Date(m.created_at).toLocaleDateString('es-AR', { day: '2-digit', month: 'short', year: 'numeric' })}
                                            </p>
                                            <p style={{ margin: 0, fontSize: '0.8375rem', color: '#374151', lineHeight: '1.5', whiteSpace: 'pre-wrap' }}>{m.contenido}</p>
                                        </div>
                                    </div>
                                    {!m.leido_at && (
                                        <button onClick={() => marcarLeido(m.id)} style={{ marginTop: '0.5rem', fontSize: '0.75rem', color: '#4f46e5', background: 'none', border: 'none', cursor: 'pointer', padding: 0 }}>
                                            ✓ Marcar como leído
                                        </button>
                                    )}
                                </div>
                            ))
                    )}

                    {/* ── Enviados ─── */}
                    {tab === 'enviados' && (
                        (enviados?.length ?? 0) === 0
                            ? <div style={{ padding: '2rem', textAlign: 'center', color: '#9ca3af', fontSize: '0.875rem' }}>No enviaste mensajes todavía.</div>
                            : enviados.map(m => (
                                <div key={m.id} style={{ padding: '0.875rem 1.25rem', borderBottom: '1px solid #f3f4f6' }}>
                                    <p style={{ margin: '0 0 0.2rem', fontSize: '0.875rem', fontWeight: '500', color: '#111827' }}>{m.asunto}</p>
                                    <p style={{ margin: '0 0 0.5rem', fontSize: '0.75rem', color: '#6b7280' }}>
                                        {new Date(m.created_at).toLocaleDateString('es-AR', { day: '2-digit', month: 'short', year: 'numeric' })}
                                        {m.leido_at ? ' · ✓ Leído' : ' · ⏳ Sin leer'}
                                    </p>
                                    <p style={{ margin: 0, fontSize: '0.8375rem', color: '#374151', lineHeight: '1.5', whiteSpace: 'pre-wrap' }}>{m.contenido}</p>
                                </div>
                            ))
                    )}

                    {/* ── Nuevo mensaje ─── */}
                    {tab === 'nuevo' && (
                        <div style={{ padding: '1.25rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                            <p style={{ margin: 0, fontSize: '0.8rem', color: '#6b7280', backgroundColor: '#f9fafb', borderRadius: '0.5rem', padding: '0.625rem 0.875rem', border: '1px solid #e5e7eb' }}>
                                ℹ Tu mensaje será recibido por la Dirección de la escuela.
                            </p>

                            {(alumnos?.length ?? 0) > 0 && (
                                <div>
                                    <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: '600', color: '#374151', marginBottom: '0.375rem' }}>
                                        Alumno de referencia (opcional)
                                    </label>
                                    <select value={alumnoId} onChange={e => setAlumnoId(e.target.value)} style={{ width: '100%', padding: '0.625rem 0.75rem', border: '1px solid #d1d5db', borderRadius: '0.5rem', fontSize: '0.875rem', boxSizing: 'border-box' }}>
                                        <option value="">Sin alumno específico</option>
                                        {alumnos.map(a => <option key={a.id} value={a.id}>{a.apellido}, {a.nombre}</option>)}
                                    </select>
                                </div>
                            )}

                            <div>
                                <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: '600', color: '#374151', marginBottom: '0.375rem' }}>Asunto *</label>
                                <input value={asunto} onChange={e => setAsunto(e.target.value)} placeholder="Ej: Consulta sobre inasistencia del martes" style={{ width: '100%', padding: '0.625rem 0.75rem', border: '1px solid #d1d5db', borderRadius: '0.5rem', fontSize: '0.875rem', boxSizing: 'border-box' }} />
                            </div>

                            <div>
                                <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: '600', color: '#374151', marginBottom: '0.375rem' }}>Mensaje *</label>
                                <textarea value={contenido} onChange={e => setContenido(e.target.value)} rows={7} placeholder="Escribí tu consulta aquí…" style={{ width: '100%', padding: '0.625rem 0.75rem', border: '1px solid #d1d5db', borderRadius: '0.5rem', fontSize: '0.875rem', resize: 'vertical', boxSizing: 'border-box' }} />
                            </div>

                            <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                                <button
                                    onClick={enviarMensaje}
                                    disabled={enviando || !asunto.trim() || !contenido.trim()}
                                    style={{ padding: '0.625rem 1.5rem', backgroundColor: enviando ? '#a5b4fc' : '#4f46e5', color: 'white', border: 'none', borderRadius: '0.5rem', fontWeight: '600', fontSize: '0.875rem', cursor: enviando ? 'not-allowed' : 'pointer' }}
                                >
                                    {enviando ? 'Enviando…' : '✉ Enviar mensaje'}
                                </button>
                            </div>
                        </div>
                    )}
                </div>
            </main>
        </div>
    );
}
