import { useEffect, useRef, useState } from 'react';
import { Head, router } from '@inertiajs/react';

/**
 * Landing pública del colegio.
 * - Presenta la propuesta institucional y las funcionalidades reales del sistema.
 * - El botón "Ingresar" abre un selector que lleva a los logins reales:
 *      /login                 -> personal del colegio
 *      /portal-familias/login -> familias
 * - El "Mensajero de Admisiones" guarda la consulta en la base de datos
 *   (POST /consultas-publicas) y dispara el aviso por email a Dirección/Secretaría.
 */

function getCsrfToken() {
    return document.querySelector('meta[name="csrf-token"]')?.content ?? '';
}

async function enviarConsulta(payload) {
    const res = await fetch('/consultas-publicas', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'Accept': 'application/json',
            'X-CSRF-TOKEN': getCsrfToken(),
        },
        body: JSON.stringify(payload),
    });

    if (!res.ok) {
        throw new Error('No se pudo enviar la consulta');
    }

    return res.json();
}

function botReplyFor(text) {
    const lower = text.toLowerCase();
    if (lower.includes('vacante')) {
        return {
            motivo: 'Vacantes',
            reply: 'Para 2026 tenemos vacantes limitadas en 1°, 2° y 5° grado. Dejame tus datos y te paso la información completa y los aranceles.',
        };
    }
    if (lower.includes('admisión') || lower.includes('admision')) {
        return {
            motivo: 'Admisión',
            reply: 'El proceso de admisión incluye una entrevista con dirección, una visita al colegio y la entrega de documentación. Te cuento el resto por email si me dejás tus datos.',
        };
    }
    if (lower.includes('visita') || lower.includes('conocer')) {
        return {
            motivo: 'Visita',
            reply: '¡Genial! Coordinamos visitas guiadas de martes a jueves de 9 a 12 h. Dejame tu nombre y email y te confirmamos un turno.',
        };
    }
    return {
        motivo: 'Consulta libre',
        reply: 'Gracias por escribirnos. Un miembro del equipo de admisiones te va a responder a la brevedad. Mientras tanto, ¿me dejás tu nombre y email para poder contactarte?',
    };
}

/* ---------------- Chat widget (reutilizado en la sección de contacto y en el flotante) ---------------- */
function ChatPanel({ onClose }) {
    const [messages, setMessages] = useState([
        { who: 'bot', text: '¡Hola! 👋 Soy el mensajero de admisiones del colegio. ¿En qué te puedo ayudar hoy?' },
    ]);
    const [typing, setTyping] = useState(false);
    const [showQuickReplies, setShowQuickReplies] = useState(true);
    const [showForm, setShowForm] = useState(false);
    const [motivo, setMotivo] = useState('');
    const [input, setInput] = useState('');
    const [form, setForm] = useState({ nombre: '', email: '', mensaje: '' });
    const [sending, setSending] = useState(false);
    const [sent, setSent] = useState(false);
    const bodyRef = useRef(null);

    useEffect(() => {
        if (bodyRef.current) bodyRef.current.scrollTop = bodyRef.current.scrollHeight;
    }, [messages, typing]);

    const addMsg = (who, text) => setMessages((m) => [...m, { who, text }]);

    const handleUserText = (text) => {
        if (!text.trim()) return;
        addMsg('me', text);
        setForm((f) => ({ ...f, mensaje: f.mensaje || text }));
        setTyping(true);
        setShowQuickReplies(false);
        const { motivo: m, reply } = botReplyFor(text);
        setMotivo(m);
        setTimeout(() => {
            setTyping(false);
            addMsg('bot', reply);
            setShowForm(true);
        }, 900);
    };

    const submit = async () => {
        if (!form.nombre.trim() || !form.email.trim()) {
            addMsg('bot', 'Me falta tu nombre o tu email para poder contactarte 🙂');
            return;
        }
        setSending(true);
        try {
            await enviarConsulta({
                nombre: form.nombre,
                email: form.email,
                mensaje: form.mensaje || 'Consulta enviada desde el mensajero de la landing.',
                motivo,
                sitio_web: '', // honeypot
            });
            setShowForm(false);
            setSent(true);
            setTyping(true);
            setTimeout(() => {
                setTyping(false);
                addMsg('bot', `¡Gracias, ${form.nombre.split(' ')[0]}! Registramos tu consulta y te vamos a escribir a ${form.email} a la brevedad. 🎓`);
            }, 700);
        } catch {
            addMsg('bot', 'Uy, no pudimos enviar tu consulta. Probá de nuevo en un momento o escribinos directamente por email.');
        } finally {
            setSending(false);
        }
    };

    return (
        <div className="chat-panel">
            <div className="chat-head">
                <div className="avt">🎓</div>
                <div>
                    <strong>Mensajero de Admisiones</strong>
                    <span><span className="dot" /> En línea · responde en minutos</span>
                </div>
                {onClose && <button className="fab-close" onClick={onClose}>✕</button>}
            </div>

            <div className="chat-body" ref={bodyRef}>
                {messages.map((m, i) => (
                    <div key={i} className={`msg ${m.who}`}>{m.text}</div>
                ))}
                {typing && (
                    <div className="typing"><span /><span /><span /></div>
                )}
            </div>

            {showQuickReplies && (
                <div className="quick-replies">
                    <button className="qr-btn" onClick={() => handleUserText('Quiero información sobre vacantes')}>Vacantes disponibles</button>
                    <button className="qr-btn" onClick={() => handleUserText('¿Cómo es el proceso de admisión?')}>Proceso de admisión</button>
                    <button className="qr-btn" onClick={() => handleUserText('Quiero coordinar una visita al colegio')}>Coordinar una visita</button>
                </div>
            )}

            {showForm && !sent && (
                <div className="chat-form show">
                    <input
                        type="text" placeholder="Nombre y apellido" value={form.nombre}
                        onChange={(e) => setForm((f) => ({ ...f, nombre: e.target.value }))}
                    />
                    <input
                        type="email" placeholder="Email de contacto" value={form.email}
                        onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
                    />
                    <textarea
                        rows={2} placeholder="Contanos brevemente tu consulta" value={form.mensaje}
                        onChange={(e) => setForm((f) => ({ ...f, mensaje: e.target.value }))}
                    />
                    <button className="btn btn-primary btn-sm" disabled={sending} onClick={submit}>
                        {sending ? 'Enviando...' : 'Enviar consulta'}
                    </button>
                </div>
            )}

            <div className="chat-input-row">
                <input
                    type="text" placeholder="Escribí tu consulta..." value={input}
                    onChange={(e) => setInput(e.target.value)}
                    onKeyDown={(e) => {
                        if (e.key === 'Enter') { handleUserText(input); setInput(''); }
                    }}
                />
                <button className="chat-send" onClick={() => { handleUserText(input); setInput(''); }}>
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none"><path d="M22 2L11 13M22 2l-7 20-4-9-9-4 20-7z" stroke="white" strokeWidth="1.8" strokeLinejoin="round" /></svg>
                </button>
            </div>
        </div>
    );
}

/* ---------------- Modal de ingreso: elige a dónde loguearse ---------------- */
function LoginModal({ open, onClose }) {
    if (!open) return null;
    return (
        <div className="modal-overlay open" onClick={(e) => e.target === e.currentTarget && onClose()}>
            <div className="modal">
                <button className="modal-close" onClick={onClose}>✕</button>
                <div className="modal-logo">
                    <span className="brand-mark" style={{ display: 'inline-flex' }}>
                        <svg width="20" height="20" viewBox="0 0 24 24" fill="none"><path d="M12 3L2 8.5L12 14L22 8.5L12 3Z" stroke="white" strokeWidth="1.8" strokeLinejoin="round" /></svg>
                    </span>
                    <h3 style={{ marginTop: 10 }}>Ingresar al sistema</h3>
                    <p style={{ fontSize: '.85rem', color: '#7a8296', marginTop: 4 }}>Elegí con qué cuenta querés entrar</p>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: 12, marginTop: 20 }}>
                    <button className="login-option" onClick={() => router.visit('/login')}>
                        <span className="login-option-ico" style={{ background: 'var(--blue-soft)' }}>👤</span>
                        <span>
                            <strong>Personal del colegio</strong>
                            <span>Docentes, secretaría y dirección</span>
                        </span>
                    </button>
                    <button className="login-option" onClick={() => router.visit('/portal-familias/login')}>
                        <span className="login-option-ico" style={{ background: '#fde4f1' }}>👨‍👩‍👧</span>
                        <span>
                            <strong>Portal de familias</strong>
                            <span>Madres, padres y tutores</span>
                        </span>
                    </button>
                </div>
            </div>
        </div>
    );
}

export default function Welcome() {
    const [modalOpen, setModalOpen] = useState(false);
    const [fabOpen, setFabOpen] = useState(false);
    const [fabBadge, setFabBadge] = useState(true);

    useEffect(() => {
        const io = new IntersectionObserver((entries) => {
            entries.forEach((e) => { if (e.isIntersecting) e.target.classList.add('in-view'); });
        }, { threshold: .25 });
        document.querySelectorAll('.fade-up, .thread').forEach((el) => io.observe(el));
        return () => io.disconnect();
    }, []);

    useEffect(() => {
        const onKey = (e) => { if (e.key === 'Escape') setModalOpen(false); };
        document.addEventListener('keydown', onKey);
        return () => document.removeEventListener('keydown', onKey);
    }, []);

    const openLogin = () => setModalOpen(true);

    return (
        <>
            <Head title="Colegio Horizonte · Educación Primaria">
                <link rel="preconnect" href="https://fonts.googleapis.com" />
                <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
                <link href="https://fonts.googleapis.com/css2?family=Baloo+2:wght@500;600;700;800&family=Plus+Jakarta+Sans:ital,wght@0,400;0,500;0,600;0,700;0,800;1,500&display=swap" rel="stylesheet" />
            </Head>
            <style>{CSS}</style>

            {/* ============ NAV ============ */}
            <header>
                <div className="wrap nav">
                    <a href="#" className="brand">
                        <span className="brand-mark">
                            <svg width="20" height="20" viewBox="0 0 24 24" fill="none"><path d="M12 3L2 8.5L12 14L22 8.5L12 3Z" stroke="white" strokeWidth="1.8" strokeLinejoin="round" /><path d="M6 11V16.5C6 16.5 8.5 19 12 19C15.5 19 18 16.5 18 16.5V11" stroke="white" strokeWidth="1.8" strokeLinecap="round" /></svg>
                        </span>
                        Colegio Horizonte
                    </a>
                    <ul className="nav-links">
                        <li><a href="#nosotros">Nosotros</a></li>
                        <li><a href="#propuesta">Propuesta educativa</a></li>
                        <li><a href="#sistema">Sistema escolar</a></li>
                        <li><a href="#vida-escolar">Vida escolar</a></li>
                        <li><a href="#contacto">Contacto</a></li>
                    </ul>
                    <div className="nav-actions">
                        <button className="btn btn-primary btn-sm" onClick={openLogin}>Ingresar</button>
                    </div>
                </div>
            </header>

            {/* ============ HERO ============ */}
            <section className="hero">
                <div className="wrap hero-grid">
                    <div>
                        <span className="eyebrow">🎓 Educación primaria · Jornada simple y extendida</span>
                        <h1>Un colegio que acompaña cada paso, <span className="accent">sin perder el hilo.</span></h1>
                        <p className="lead">En Horizonte combinamos calidez humana con un seguimiento pedagógico real: cada boletín, cada ausencia y cada logro queda registrado y disponible para la familia, todos los días del año.</p>
                        <div className="pill-row">
                            <span className="pill"><span className="dot" /> Portal para familias</span>
                            <span className="pill"><span className="dot" /> Boletines online</span>
                            <span className="pill"><span className="dot" /> Comunicados en tiempo real</span>
                        </div>
                        <div className="hero-actions">
                            <a href="#contacto" className="btn btn-primary">Quiero conocer el colegio</a>
                            <button className="btn btn-ghost" onClick={openLogin}>Ingresar al sistema</button>
                        </div>
                    </div>
                    <div className="hero-art">
                        <div className="blob blob-1" />
                        <div className="blob blob-2" />
                        <div className="blob blob-3" />
                        <div className="blob blob-4" />
                        <div className="hero-card hc-1">
                            <svg width="34" height="34" viewBox="0 0 24 24" fill="none"><rect x="3" y="4" width="18" height="14" rx="2" stroke="#2452D9" strokeWidth="1.7" /><path d="M3 8H21" stroke="#2452D9" strokeWidth="1.7" /></svg>
                            Boletín 2° trimestre listo
                        </div>
                        <div className="hero-card hc-2">
                            <svg width="34" height="34" viewBox="0 0 24 24" fill="none"><path d="M20 12C20 16.4183 16.4183 20 12 20C7.58172 20 4 16.4183 4 12C4 7.58172 7.58172 4 12 4" stroke="#2FAE7A" strokeWidth="1.8" strokeLinecap="round" /><path d="M9 12L11 14L16 8" stroke="#2FAE7A" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" /></svg>
                            Asistencia confirmada
                        </div>
                        <div className="hero-card hc-3">
                            <svg width="30" height="30" viewBox="0 0 24 24" fill="none"><path d="M12 2L14.5 8.5L21 9.3L16 13.8L17.5 20.5L12 17L6.5 20.5L8 13.8L3 9.3L9.5 8.5L12 2Z" fill="#FFC145" /></svg>
                            Nuevo comunicado
                        </div>
                    </div>
                </div>
            </section>

            <Thread id="t0" color="#8fb0f5" />

            {/* ============ NOSOTROS ============ */}
            <section id="nosotros">
                <div className="wrap">
                    <div className="section-head fade-up">
                        <span className="eyebrow">¿Por qué Horizonte?</span>
                        <h2>Rigurosidad académica, con acompañamiento de cerca</h2>
                        <p>Somos un colegio de gestión que combina un plan de estudios sólido con un vínculo cercano entre docentes y familias, apoyado por herramientas digitales pensadas para la escuela primaria.</p>
                    </div>
                    <div className="grid grid-6 fade-up">
                        <Card bg="var(--blue-soft)" stroke="#2452D9" title="Seguimiento pedagógico real" text="Calificaciones, asistencia y observaciones cargadas por los docentes y visibles para la familia al instante." icon={<path d="M4 19V6a2 2 0 012-2h8l6 6v9a2 2 0 01-2 2H6a2 2 0 01-2-2z" />} />
                        <Card bg="#fff2dc" stroke="#b5790a" title="Docentes con vocación" text="Un equipo estable, capacitado y con acompañamiento pedagógico continuo durante todo el ciclo lectivo." icon={<path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5" />} />
                        <Card bg="#fde9e6" stroke="#e0503c" title="Contención afectiva" text="Gabinete psicopedagógico y tutorías por sección para acompañar el desarrollo emocional de cada alumno." icon={<path d="M12 21s-8-4.5-8-11a5 5 0 0110-1 5 5 0 0110 1c0 6.5-8 11-8 11z" />} />
                        <Card bg="#e4f7ee" stroke="#2FAE7A" title="Actividades extracurriculares" text="Deporte, arte, robótica y ajedrez integrados a la jornada, dentro y fuera del aula." icon={<><rect x="3" y="11" width="7" height="10" rx="1.5" /><rect x="14" y="4" width="7" height="17" rx="1.5" /></>} />
                        <Card bg="#ece5fd" stroke="#8B5CF6" title="Comunicación directa" text="Comunicados, notificaciones y mensajería con el colegio desde un único lugar, sin grupos dispersos." icon={<path d="M3 12h4l3-9 4 18 3-9h4" />} />
                        <Card bg="#fde4f1" stroke="#F5479F" title="Portal para familias" text="Acceso propio para madres, padres y tutores: boletines, asistencias y comunicados, con su propio ingreso." icon={<path d="M12 15a4 4 0 004-4V6a4 4 0 00-8 0v5a4 4 0 004 4zM19 11a7 7 0 01-14 0M12 18v3" />} />
                    </div>
                </div>
            </section>

            <Thread id="t1" color="#c3aef7" />

            {/* ============ PROPUESTA EDUCATIVA ============ */}
            <section id="propuesta">
                <div className="wrap">
                    <div className="section-head fade-up">
                        <span className="eyebrow" style={{ background: '#ece5fd', color: '#6d3ce0' }}>Propuesta educativa</span>
                        <h2>Un camino pensado por ciclo</h2>
                        <p>Cada etapa de la primaria tiene objetivos, ritmos y acompañamientos distintos. Así organizamos el recorrido de cada alumno.</p>
                    </div>
                    <div className="grid grid-3 fade-up">
                        <div className="ciclo-card ciclo-1"><span className="ciclo-tag">1° a 3° grado</span><h3>Primer Ciclo</h3><p>Alfabetización, lectoescritura y el primer acercamiento al pensamiento lógico-matemático, en grupos reducidos.</p></div>
                        <div className="ciclo-card ciclo-2"><span className="ciclo-tag">4° a 6° grado</span><h3>Segundo Ciclo</h3><p>Consolidación de contenidos, trabajo por proyectos y desarrollo de autonomía y pensamiento crítico.</p></div>
                        <div className="ciclo-card ciclo-3"><span className="ciclo-tag">Todos los grados</span><h3>Jornada Extendida</h3><p>Talleres de inglés, arte, deporte y apoyo escolar en el turno opuesto, con inscripción por cuatrimestre.</p></div>
                    </div>
                </div>
            </section>

            <Thread id="t2" color="#ffb3a6" />

            {/* ============ SISTEMA ESCOLAR ============ */}
            <section id="sistema">
                <div className="wrap">
                    <div className="system-panel fade-up">
                        <div>
                            <span className="eyebrow" style={{ background: 'rgba(255,255,255,.12)', color: '#fff' }}>Sistema de gestión escolar</span>
                            <h2 style={{ marginTop: 14 }}>Todo lo que pasa en el colegio, en un solo lugar</h2>
                            <p style={{ marginTop: 12 }}>Familias, docentes y equipo directivo acceden con su propio usuario. Nada se pierde en carpetas, cuadernos de comunicaciones o grupos de mensajería.</p>
                            <div className="feat-grid" style={{ marginTop: 26 }}>
                                <Feature title="Boletines online" text="Calificaciones por trimestre y área" icon={<path d="M4 19V6a2 2 0 012-2h8l6 6v9a2 2 0 01-2 2H6a2 2 0 01-2-2z" />} />
                                <Feature title="Asistencia diaria" text="Registro y aviso automático de ausencias" icon={<><path d="M20 12C20 16.4183 16.4183 20 12 20C7.58172 20 4 16.4183 4 12C4 7.58172 7.58172 4 12 4" /><path d="M9 12L11 14L16 8" /></>} />
                                <Feature title="Comunicados y mensajería" text="Un solo canal oficial con el colegio" icon={<path d="M21 11.5a8.38 8.38 0 01-.9 3.8 8.5 8.5 0 01-7.6 4.7 8.38 8.38 0 01-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 01-.9-3.8 8.5 8.5 0 014.7-7.6 8.38 8.38 0 013.8-.9h.5a8.48 8.48 0 018 8v.5z" />} />
                                <Feature title="Juegos educativos" text="Práctica de matemática con puntos y niveles" icon={<path d="M12 2l2.5 6.5L21 9.3l-5 4.5 1.5 6.7L12 17l-5.5 3.5L8 13.8l-5-4.5 6.5-.8L12 2z" />} />
                            </div>
                            <div className="mini-btn-row">
                                <button className="btn btn-primary" onClick={() => router.visit('/portal-familias/login')}>Ingresar al portal de familias</button>
                                <button className="btn btn-ghost" style={{ background: 'transparent', borderColor: 'rgba(255,255,255,.3)', color: '#fff' }} onClick={() => router.visit('/login')}>Ingreso para personal</button>
                            </div>
                        </div>
                        <div className="mockup">
                            <div className="mockup-bar"><span /><span /><span /></div>
                            <div className="mockup-row"><span>Matemática · 4° B</span><span className="badge-ok">9</span></div>
                            <div className="mockup-row"><span>Lengua · 4° B</span><span className="badge-ok">8</span></div>
                            <div className="mockup-row"><span>Asistencia de hoy</span><span className="badge-ok">Presente</span></div>
                            <div className="mockup-row"><span>Cuota jornada extendida</span><span className="badge-pending">Pendiente</span></div>
                            <div className="mockup-row"><span>Comunicado: Acto 9 de Julio</span><span className="badge-ok">Leído</span></div>
                        </div>
                    </div>
                </div>
            </section>

            <Thread id="t3" color="#7fe0da" />

            {/* ============ VIDA ESCOLAR ============ */}
            <section id="vida-escolar" className="alt-bg">
                <div className="wrap" style={{ padding: '56px 24px' }}>
                    <div className="section-head fade-up">
                        <span className="eyebrow" style={{ background: '#d9f5f3', color: '#0e8b86' }}>Vida escolar</span>
                        <h2>Aprender también fuera del aula</h2>
                        <p>Un calendario de actividades pensado para que cada alumno descubra un interés propio.</p>
                    </div>
                    <div className="grid grid-6 fade-up">
                        <Activity emoji="⚽" bg="#e4f7ee" label="Deporte" />
                        <Activity emoji="🎨" bg="#fde4f1" label="Arte y música" />
                        <Activity emoji="♟️" bg="var(--blue-soft)" label="Ajedrez" />
                        <Activity emoji="🤖" bg="#ece5fd" label="Robótica" />
                        <Activity emoji="📚" bg="#fff2dc" label="Biblioteca" />
                        <Activity emoji="🌱" bg="#d9f5f3" label="Huerta escolar" />
                    </div>
                </div>
            </section>

            <Thread id="t4" color="#f7a8d2" />

            {/* ============ TESTIMONIOS ============ */}
            <section>
                <div className="wrap">
                    <div className="section-head fade-up">
                        <span className="eyebrow" style={{ background: '#fde4f1', color: '#c22a80' }}>Familias Horizonte</span>
                        <h2>Lo que cuentan quienes ya son parte</h2>
                    </div>
                    <div className="grid grid-3 fade-up">
                        <Testimonial color="var(--blue)" initials="MG" name="Marina G." role="Mamá de 4° grado" text={`"Antes me enteraba de todo por el grupo de WhatsApp del curso. Ahora entro al portal y veo las notas y la asistencia de mi hijo al toque."`} />
                        <Testimonial color="var(--coral)" initials="RL" name="Rodrigo L." role="Docente de 2° ciclo" text={`"Como docente, cargar la asistencia y las calificaciones me lleva minutos y las familias lo ven al instante. Se ahorra un montón de idas y vueltas."`} />
                        <Testimonial color="var(--green)" initials="FS" name="Florencia S." role="Mamá de 1° grado" text={`"Elegimos Horizonte por el trato humano, pero lo que nos sorprendió fue lo simple que es hacer un trámite o una consulta desde el celular."`} />
                    </div>
                </div>
            </section>

            <Thread id="t5" color="#8fdcb8" />

            {/* ============ CONTACTO + MENSAJERO ============ */}
            <section id="contacto">
                <div className="wrap">
                    <div className="section-head fade-up">
                        <span className="eyebrow" style={{ background: '#e4f7ee', color: '#1c8f62' }}>Admisiones</span>
                        <h2>Contanos qué necesitás saber</h2>
                        <p>Escribinos por el mensajero o dejanos tus datos: te respondemos a la brevedad.</p>
                    </div>
                    <div className="contact-grid fade-up">
                        <div className="info-card">
                            <h3 style={{ marginBottom: 20 }}>Colegio Horizonte</h3>
                            <InfoRow label="Sede única" value="Av. Belgrano 1450, San Salvador de Jujuy" icon={<path d="M21 10c0 6-9 12-9 12S3 16 3 10a9 9 0 0118 0z" />} />
                            <InfoRow label="Teléfono" value="+54 388 4 55-0102" icon={<path d="M22 16.9v3a2 2 0 01-2.2 2 19.8 19.8 0 01-8.6-3.1 19.5 19.5 0 01-6-6 19.8 19.8 0 01-3.1-8.7A2 2 0 014.1 2h3a2 2 0 012 1.7c.1.9.3 1.8.6 2.7a2 2 0 01-.4 2.1L8 9.9a16 16 0 006 6l1.4-1.3a2 2 0 012.1-.4c.9.3 1.8.5 2.7.6a2 2 0 011.8 2.1z" />} />
                            <InfoRow label="Email" value="admisiones@colegiohorizonte.edu.ar" icon={<path d="M4 4h16v16H4zM4 6l8 7 8-7" />} />
                            <InfoRow label="Horario de atención" value="Lunes a viernes de 8 a 16 h" icon={<><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></>} />
                            <a href="mailto:admisiones@colegiohorizonte.edu.ar" className="btn btn-primary" style={{ width: '100%', marginTop: 8, textAlign: 'center' }}>Agendar una visita</a>
                        </div>
                        <ChatPanel />
                    </div>
                </div>
            </section>

            {/* ============ CTA FINAL ============ */}
            <section>
                <div className="wrap">
                    <div className="cta-final fade-up">
                        <h2>Dale a tu hijo o hija un colegio que le sigue el hilo a cada paso</h2>
                        <p>Familias, docentes y directivos, todos conectados a través de un mismo sistema, sin perder ningún detalle en el camino.</p>
                        <div className="hero-actions" style={{ justifyContent: 'center' }}>
                            <a href="#contacto" className="btn btn-coral">Escribinos ahora</a>
                            <button className="btn btn-ghost" onClick={openLogin}>Ingresar al sistema</button>
                        </div>
                    </div>
                </div>
            </section>

            {/* ============ FOOTER ============ */}
            <footer>
                <div className="wrap">
                    <div className="foot-grid">
                        <div>
                            <div className="foot-brand">
                                <span className="brand-mark">
                                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none"><path d="M12 3L2 8.5L12 14L22 8.5L12 3Z" stroke="white" strokeWidth="1.8" strokeLinejoin="round" /></svg>
                                </span>
                                Colegio Horizonte
                            </div>
                            <p style={{ fontSize: '.87rem', color: '#9aa2c2', maxWidth: 280, lineHeight: 1.6 }}>Educación primaria con jornada simple y extendida. Gestionamos todo el vínculo con las familias en un solo sistema.</p>
                        </div>
                        <div>
                            <h4>El colegio</h4>
                            <ul>
                                <li><a href="#nosotros">Nosotros</a></li>
                                <li><a href="#propuesta">Propuesta educativa</a></li>
                                <li><a href="#vida-escolar">Vida escolar</a></li>
                                <li><a href="#contacto">Admisiones</a></li>
                            </ul>
                        </div>
                        <div>
                            <h4>Sistema escolar</h4>
                            <ul>
                                <li><a href="#" onClick={(e) => { e.preventDefault(); router.visit('/login'); }}>Ingreso personal</a></li>
                                <li><a href="#" onClick={(e) => { e.preventDefault(); router.visit('/portal-familias/login'); }}>Portal de familias</a></li>
                                <li><a href="#sistema">Funcionalidades</a></li>
                            </ul>
                        </div>
                        <div>
                            <h4>Contacto</h4>
                            <ul>
                                <li>Av. Belgrano 1450</li>
                                <li>San Salvador de Jujuy</li>
                                <li>+54 388 4 55-0102</li>
                                <li>admisiones@colegiohorizonte.edu.ar</li>
                            </ul>
                        </div>
                    </div>
                    <div className="foot-bottom">
                        <span>© {new Date().getFullYear()} Colegio Horizonte. Todos los derechos reservados.</span>
                        <span>Sistema de Gestión Escolar</span>
                    </div>
                </div>
            </footer>

            {/* ============ FAB MENSAJERO FLOTANTE ============ */}
            <button className="fab" onClick={() => { setFabOpen((v) => !v); setFabBadge(false); }}>
                {fabBadge && <span className="fab-badge">1</span>}
                <svg width="26" height="26" viewBox="0 0 24 24" fill="none"><path d="M21 11.5a8.38 8.38 0 01-.9 3.8 8.5 8.5 0 01-7.6 4.7 8.38 8.38 0 01-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 01-.9-3.8 8.5 8.5 0 014.7-7.6 8.38 8.38 0 013.8-.9h.5a8.48 8.48 0 018 8v.5z" fill="white" /></svg>
            </button>

            <div className={`fab-panel ${fabOpen ? 'open' : ''}`}>
                <ChatPanel onClose={() => setFabOpen(false)} />
            </div>

            <LoginModal open={modalOpen} onClose={() => setModalOpen(false)} />
        </>
    );
}

/* ---------------- Subcomponentes chicos ---------------- */
function Thread({ id, color }) {
    return (
        <div className="thread" id={id}>
            <svg width="4" height="60" viewBox="0 0 4 60"><path d="M2 0 L2 60" stroke={color} strokeWidth="3" strokeLinecap="round" /></svg>
        </div>
    );
}

function Card({ bg, stroke, title, text, icon }) {
    return (
        <div className="card">
            <div className="icon-badge" style={{ background: bg }}>
                <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke={stroke} strokeWidth="1.7">{icon}</svg>
            </div>
            <h3>{title}</h3>
            <p>{text}</p>
        </div>
    );
}

function Feature({ title, text, icon }) {
    return (
        <div className="feature-row">
            <div className="feature-ico"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#2452D9" strokeWidth="1.7">{icon}</svg></div>
            <div><h4>{title}</h4><p>{text}</p></div>
        </div>
    );
}

function Activity({ emoji, bg, label }) {
    return (
        <div className="act-pill">
            <span className="act-emoji" style={{ background: bg }}>{emoji}</span>
            <span>{label}</span>
        </div>
    );
}

function Testimonial({ color, initials, name, role, text }) {
    return (
        <div className="testi-card">
            <p>{text}</p>
            <div className="testi-who">
                <div className="avatar" style={{ background: color }}>{initials}</div>
                <div><strong>{name}</strong><span>{role}</span></div>
            </div>
        </div>
    );
}

function InfoRow({ label, value, icon }) {
    return (
        <div className="info-row">
            <div className="ico"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#2452D9" strokeWidth="1.6">{icon}</svg></div>
            <div><strong>{label}</strong><span>{value}</span></div>
        </div>
    );
}

const CSS = `
:root{
  --navy:#101B33; --ink:#28324a; --blue:#2452D9; --blue-dark:#173da8; --blue-soft:#e7edfd;
  --sky:#EAF1FE; --paper:#F6F8FC; --white:#ffffff; --yellow:#FFC145; --coral:#FF6F59;
  --green:#2FAE7A; --purple:#8B5CF6; --teal:#17B6B0; --pink:#F5479F; --line:#dbe3f5;
  --radius:20px; --shadow:0 10px 30px rgba(16,27,51,.08); --shadow-lg:0 20px 50px rgba(16,27,51,.14);
}
*{box-sizing:border-box;}
body{background:var(--paper);color:var(--ink);font-family:'Plus Jakarta Sans', system-ui, sans-serif;-webkit-font-smoothing:antialiased;overflow-x:hidden;margin:0;}
h1,h2,h3,h4{font-family:'Baloo 2', 'Plus Jakarta Sans', sans-serif;color:var(--navy);margin:0;line-height:1.15;}
a{color:inherit;}
.wrap{max-width:1180px;margin:0 auto;padding:0 24px;}
.eyebrow{display:inline-flex;align-items:center;gap:8px;font-weight:700;font-size:.78rem;letter-spacing:.06em;text-transform:uppercase;color:var(--blue-dark);background:var(--blue-soft);padding:6px 14px;border-radius:100px;}
.btn{display:inline-flex;align-items:center;justify-content:center;gap:8px;font-family:inherit;font-weight:700;font-size:.95rem;padding:13px 24px;border-radius:100px;border:2px solid transparent;cursor:pointer;text-decoration:none;transition:transform .15s ease, box-shadow .15s ease, background .15s ease;}
.btn:active{transform:scale(.97);}
.btn-primary{background:var(--blue);color:#fff;box-shadow:0 8px 20px rgba(36,82,217,.28);}
.btn-primary:hover{background:var(--blue-dark);}
.btn-ghost{background:#fff;color:var(--navy);border-color:var(--line);}
.btn-ghost:hover{border-color:var(--blue);color:var(--blue-dark);}
.btn-coral{background:var(--coral);color:#fff;box-shadow:0 8px 20px rgba(255,111,89,.32);}
.btn-coral:hover{background:#ec5b46;}
.btn-sm{padding:9px 18px;font-size:.85rem;}
header{position:sticky;top:0;z-index:60;background:rgba(246,248,252,.82);backdrop-filter:blur(10px);border-bottom:1px solid var(--line);}
.nav{display:flex;align-items:center;justify-content:space-between;padding:14px 0;}
.brand{display:flex;align-items:center;gap:10px;font-family:'Baloo 2';font-weight:800;font-size:1.25rem;color:var(--navy);text-decoration:none;}
.brand-mark{width:38px;height:38px;border-radius:11px;background:linear-gradient(140deg,var(--blue),#5b7ef0);display:flex;align-items:center;justify-content:center;flex-shrink:0;box-shadow:0 6px 14px rgba(36,82,217,.35);}
.nav-links{display:flex;gap:30px;list-style:none;margin:0;padding:0;}
.nav-links a{font-weight:600;font-size:.92rem;text-decoration:none;color:var(--ink);opacity:.85;}
.nav-links a:hover{opacity:1;color:var(--blue-dark);}
@media(max-width:920px){.nav-links{display:none;}}
.hero{position:relative;padding:64px 0 40px;overflow:hidden;}
.hero-grid{display:grid;grid-template-columns:1.05fr .95fr;gap:56px;align-items:center;}
@media(max-width:920px){.hero-grid{grid-template-columns:1fr;}}
.hero h1{font-size:clamp(2.1rem,4vw,3.15rem);font-weight:700;letter-spacing:-.01em;margin:18px 0 20px;}
.hero h1 .accent{color:var(--blue);}
.hero p.lead{font-size:1.08rem;color:#4a5473;max-width:520px;margin-bottom:26px;}
.pill-row{display:flex;flex-wrap:wrap;gap:10px;margin-bottom:30px;}
.pill{font-size:.82rem;font-weight:700;color:var(--navy);background:#fff;border:1.5px solid var(--line);padding:7px 14px;border-radius:100px;display:flex;align-items:center;gap:6px;}
.pill .dot{width:7px;height:7px;border-radius:50%;background:var(--green);}
.hero-actions{display:flex;gap:14px;flex-wrap:wrap;}
.hero-art{position:relative;height:420px;}
.blob{position:absolute;border-radius:42% 58% 65% 35% / 45% 40% 60% 55%;}
.blob-1{width:340px;height:340px;background:linear-gradient(150deg,#dbe6ff,#fff);top:0;right:10px;}
.blob-2{width:150px;height:150px;background:var(--yellow);opacity:.9;bottom:10px;left:0;border-radius:50%;}
.blob-3{width:90px;height:90px;background:var(--pink);opacity:.85;top:60px;left:60px;border-radius:50%;}
.blob-4{width:70px;height:70px;background:var(--teal);opacity:.85;bottom:120px;right:120px;border-radius:38% 62% 55% 45%/50% 45% 55% 50%;}
.hero-card{position:absolute;background:#fff;border-radius:18px;box-shadow:var(--shadow-lg);padding:16px 18px;display:flex;align-items:center;gap:12px;font-weight:700;font-size:.9rem;}
.hc-1{top:26px;left:6px;animation:float1 6s ease-in-out infinite;}
.hc-2{bottom:70px;right:8px;animation:float2 7s ease-in-out infinite;}
.hc-3{top:190px;right:60px;animation:float1 5.5s ease-in-out infinite .4s;}
@keyframes float1{0%,100%{transform:translateY(0)}50%{transform:translateY(-12px)}}
@keyframes float2{0%,100%{transform:translateY(0)}50%{transform:translateY(10px)}}
@media(max-width:920px){.hero-art{height:300px;margin-top:20px;} .blob-1{width:240px;height:240px;}}
@media(prefers-reduced-motion:reduce){.hero-card,.blob{animation:none!important;}}
.thread{display:flex;justify-content:center;margin:0 auto;width:100%;max-width:1180px;}
.thread svg path{stroke-dasharray:300;stroke-dashoffset:300;transition:stroke-dashoffset 1.1s cubic-bezier(.4,0,.2,1);}
.thread.in-view svg path{stroke-dashoffset:0;}
section{padding:20px 0 76px;}
.section-head{max-width:640px;margin:0 auto 44px;text-align:center;}
.section-head h2{font-size:clamp(1.7rem,2.6vw,2.3rem);margin:14px 0 12px;}
.section-head p{color:#4a5473;font-size:1.02rem;}
.alt-bg{background:linear-gradient(120deg,#eaf1fe 0%,#f2ecfd 45%,#fdeef5 100%);border-radius:36px;}
.grid{display:grid;gap:22px;}
.grid-3{grid-template-columns:repeat(3,1fr);}
.grid-6{grid-template-columns:repeat(3,1fr);}
@media(max-width:900px){.grid-3,.grid-6{grid-template-columns:1fr 1fr;}}
@media(max-width:600px){.grid-3,.grid-6{grid-template-columns:1fr;}}
.card{background:#fff;border-radius:var(--radius);padding:26px 24px;box-shadow:var(--shadow);border:1px solid #eef1fa;transition:transform .2s ease, box-shadow .2s ease;}
.card:hover{transform:translateY(-4px);box-shadow:var(--shadow-lg);}
.icon-badge{width:52px;height:52px;border-radius:14px;display:flex;align-items:center;justify-content:center;margin-bottom:16px;}
.card h3{font-size:1.08rem;margin-bottom:8px;}
.card p{margin:0;color:#525c78;font-size:.92rem;line-height:1.5;}
.ciclo-card{position:relative;overflow:hidden;color:#fff;padding:32px 26px;border-radius:var(--radius);min-height:220px;display:flex;flex-direction:column;justify-content:flex-end;}
.ciclo-card h3{color:#fff;font-size:1.3rem;margin-bottom:8px;}
.ciclo-card p{color:rgba(255,255,255,.88);font-size:.9rem;}
.ciclo-1{background:linear-gradient(150deg,#2452D9,#1638A6);}
.ciclo-2{background:linear-gradient(150deg,#173da8,#101B33);}
.ciclo-3{background:linear-gradient(150deg,#FF6F59,#e0503c);}
.ciclo-tag{position:absolute;top:20px;left:26px;font-size:.75rem;font-weight:800;letter-spacing:.05em;text-transform:uppercase;opacity:.85;}
.feature-row{display:flex;align-items:center;gap:20px;padding:18px 22px;background:#fff;border-radius:16px;box-shadow:var(--shadow);border:1px solid #eef1fa;}
.feature-ico{width:46px;height:46px;border-radius:12px;background:var(--blue-soft);display:flex;align-items:center;justify-content:center;flex-shrink:0;}
.feature-row h4{font-size:.98rem;margin-bottom:3px;}
.feature-row p{margin:0;font-size:.85rem;color:#5b6480;}
.feat-grid{display:grid;grid-template-columns:1fr 1fr;gap:16px;}
@media(max-width:800px){.feat-grid{grid-template-columns:1fr;}}
.system-panel{background:var(--navy);border-radius:28px;padding:44px;color:#fff;display:grid;grid-template-columns:1fr 1fr;gap:40px;align-items:center;}
@media(max-width:900px){.system-panel{grid-template-columns:1fr;padding:32px 24px;}}
.system-panel h2{color:#fff;}
.system-panel p{color:#c4cbe0;}
.mini-btn-row{display:flex;gap:12px;flex-wrap:wrap;margin-top:22px;}
.mockup{background:#fff;border-radius:18px;padding:20px;box-shadow:var(--shadow-lg);}
.mockup-bar{display:flex;gap:6px;margin-bottom:14px;}
.mockup-bar span{width:9px;height:9px;border-radius:50%;background:#e2e6f0;}
.mockup-row{display:flex;justify-content:space-between;align-items:center;padding:10px 0;border-bottom:1px solid #f0f2f8;font-size:.85rem;color:var(--ink);}
.mockup-row:last-child{border-bottom:none;}
.badge-ok{background:#e4f7ee;color:var(--green);font-weight:700;font-size:.72rem;padding:3px 10px;border-radius:100px;}
.badge-pending{background:#fef3d9;color:#b5790a;font-weight:700;font-size:.72rem;padding:3px 10px;border-radius:100px;}
.act-pill{display:flex;flex-direction:column;align-items:center;text-align:center;gap:10px;background:#fff;border-radius:18px;padding:24px 14px;box-shadow:var(--shadow);border:1px solid #eef1fa;}
.act-emoji{font-size:1.8rem;width:64px;height:64px;border-radius:50%;display:flex;align-items:center;justify-content:center;}
.act-pill span{font-weight:700;font-size:.88rem;}
.testi-card{background:#fff;border-radius:var(--radius);padding:26px;box-shadow:var(--shadow);border:1px solid #eef1fa;}
.testi-card p{font-size:.96rem;color:#3a4360;line-height:1.55;}
.testi-who{display:flex;align-items:center;gap:12px;margin-top:16px;}
.avatar{width:42px;height:42px;border-radius:50%;display:flex;align-items:center;justify-content:center;font-weight:800;color:#fff;font-size:.9rem;}
.testi-who strong{display:block;font-size:.88rem;color:var(--navy);}
.testi-who span{font-size:.78rem;color:#7a8296;}
.contact-grid{display:grid;grid-template-columns:.85fr 1.15fr;gap:28px;align-items:stretch;}
@media(max-width:900px){.contact-grid{grid-template-columns:1fr;}}
.info-card{background:#fff;border-radius:var(--radius);padding:32px;box-shadow:var(--shadow);border:1px solid #eef1fa;}
.info-row{display:flex;gap:14px;margin-bottom:20px;align-items:flex-start;}
.info-row .ico{width:38px;height:38px;border-radius:10px;background:var(--blue-soft);display:flex;align-items:center;justify-content:center;flex-shrink:0;}
.info-row strong{display:block;font-size:.9rem;color:var(--navy);}
.info-row span{font-size:.85rem;color:#5b6480;}
.chat-panel{background:#fff;border-radius:var(--radius);box-shadow:var(--shadow);border:1px solid #eef1fa;display:flex;flex-direction:column;overflow:hidden;height:100%;min-height:460px;}
.chat-head{background:linear-gradient(120deg,var(--blue),#1638A6);color:#fff;padding:18px 20px;display:flex;align-items:center;gap:12px;}
.chat-head .avt{width:38px;height:38px;border-radius:50%;background:#fff;display:flex;align-items:center;justify-content:center;font-size:1.1rem;}
.chat-head strong{display:block;font-size:.92rem;}
.chat-head span{font-size:.76rem;color:#dce4ff;display:flex;align-items:center;gap:5px;}
.chat-head span .dot{width:7px;height:7px;border-radius:50%;background:#3ee08a;display:inline-block;}
.chat-body{flex:1;padding:20px;overflow-y:auto;display:flex;flex-direction:column;gap:12px;background:var(--paper);}
.msg{max-width:80%;padding:11px 15px;border-radius:16px;font-size:.87rem;line-height:1.45;}
.msg.bot{background:#fff;border:1px solid #eef1fa;align-self:flex-start;border-bottom-left-radius:4px;box-shadow:0 2px 8px rgba(16,27,51,.05);}
.msg.me{background:var(--blue);color:#fff;align-self:flex-end;border-bottom-right-radius:4px;}
.typing{display:flex;gap:4px;padding:12px 15px;background:#fff;border:1px solid #eef1fa;border-radius:16px;border-bottom-left-radius:4px;align-self:flex-start;width:fit-content;}
.typing span{width:6px;height:6px;border-radius:50%;background:#b7c0d8;animation:blink 1.2s infinite ease-in-out;}
.typing span:nth-child(2){animation-delay:.2s;}
.typing span:nth-child(3){animation-delay:.4s;}
@keyframes blink{0%,80%,100%{opacity:.3}40%{opacity:1}}
.quick-replies{display:flex;flex-wrap:wrap;gap:8px;padding:0 20px 14px;background:var(--paper);}
.qr-btn{background:#fff;border:1.5px solid var(--line);color:var(--blue-dark);font-weight:700;font-size:.78rem;padding:7px 13px;border-radius:100px;cursor:pointer;}
.qr-btn:hover{border-color:var(--blue);background:var(--blue-soft);}
.chat-form{display:none;flex-direction:column;gap:10px;padding:14px 20px;background:#fff;border-top:1px solid #eef1fa;}
.chat-form.show{display:flex;}
.chat-form input,.chat-form textarea{border:1.5px solid var(--line);border-radius:10px;padding:9px 12px;font-family:inherit;font-size:.87rem;outline:none;resize:none;}
.chat-form input:focus,.chat-form textarea:focus{border-color:var(--blue);}
.chat-input-row{display:flex;gap:10px;padding:14px 20px;border-top:1px solid #eef1fa;}
.chat-input-row input{flex:1;border:1.5px solid var(--line);border-radius:100px;padding:11px 16px;font-family:inherit;font-size:.88rem;outline:none;}
.chat-input-row input:focus{border-color:var(--blue);}
.chat-send{width:42px;height:42px;border-radius:50%;background:var(--blue);border:none;color:#fff;cursor:pointer;display:flex;align-items:center;justify-content:center;flex-shrink:0;}
.chat-send:hover{background:var(--blue-dark);}
.fab{position:fixed;bottom:24px;right:24px;z-index:70;width:60px;height:60px;border-radius:50%;background:var(--coral);border:none;box-shadow:0 12px 26px rgba(255,111,89,.4);cursor:pointer;display:flex;align-items:center;justify-content:center;color:#fff;animation:pulse 2.4s infinite;}
.fab:hover{background:#ec5b46;}
@keyframes pulse{0%{box-shadow:0 12px 26px rgba(255,111,89,.4),0 0 0 0 rgba(255,111,89,.5)}70%{box-shadow:0 12px 26px rgba(255,111,89,.4),0 0 0 14px rgba(255,111,89,0)}100%{box-shadow:0 12px 26px rgba(255,111,89,.4),0 0 0 0 rgba(255,111,89,0)}}
.fab-badge{position:absolute;top:-4px;right:-4px;background:var(--yellow);color:var(--navy);font-size:.7rem;font-weight:800;width:20px;height:20px;border-radius:50%;display:flex;align-items:center;justify-content:center;border:2px solid #fff;}
.fab-panel{position:fixed;bottom:96px;right:24px;z-index:70;width:360px;max-width:calc(100vw - 32px);transform:translateY(20px) scale(.96);opacity:0;pointer-events:none;transition:.22s ease;}
.fab-panel.open{transform:translateY(0) scale(1);opacity:1;pointer-events:auto;}
.fab-panel .chat-panel{height:480px;min-height:0;}
.fab-close{background:none;border:none;color:#fff;cursor:pointer;margin-left:auto;font-size:1.1rem;line-height:1;}
.cta-final{background:linear-gradient(135deg,#8B5CF6,var(--blue) 45%,#173da8 75%,var(--navy));border-radius:32px;padding:60px 48px;text-align:center;color:#fff;position:relative;overflow:hidden;}
.cta-final h2{color:#fff;font-size:clamp(1.6rem,3vw,2.2rem);}
.cta-final p{color:#dbe3ff;max-width:520px;margin:14px auto 26px;}
footer{background:var(--navy);color:#c4cbe0;padding:56px 0 26px;margin-top:20px;}
.foot-grid{display:grid;grid-template-columns:1.4fr 1fr 1fr 1fr;gap:36px;}
@media(max-width:800px){.foot-grid{grid-template-columns:1fr 1fr;}}
footer h4{color:#fff;font-size:.92rem;margin-bottom:14px;}
footer ul{list-style:none;padding:0;margin:0;display:flex;flex-direction:column;gap:10px;}
footer a{text-decoration:none;color:#aab3d0;font-size:.87rem;}
footer a:hover{color:#fff;}
.foot-brand{display:flex;align-items:center;gap:10px;font-family:'Baloo 2';font-weight:800;font-size:1.15rem;color:#fff;margin-bottom:12px;}
.foot-bottom{border-top:1px solid rgba(255,255,255,.1);margin-top:40px;padding-top:22px;display:flex;justify-content:space-between;flex-wrap:wrap;gap:10px;font-size:.8rem;color:#8993b8;}
.modal-overlay{position:fixed;inset:0;background:rgba(16,27,51,.55);backdrop-filter:blur(3px);z-index:90;display:none;align-items:center;justify-content:center;padding:20px;}
.modal-overlay.open{display:flex;}
.modal{background:#fff;border-radius:24px;width:100%;max-width:400px;padding:30px 28px 28px;box-shadow:var(--shadow-lg);position:relative;}
.modal-close{position:absolute;top:16px;right:16px;background:var(--paper);border:none;width:32px;height:32px;border-radius:50%;cursor:pointer;display:flex;align-items:center;justify-content:center;color:var(--navy);}
.modal-logo{text-align:center;}
.modal-logo .brand-mark{margin:0 auto 10px;}
.login-option{display:flex;align-items:center;gap:14px;width:100%;text-align:left;background:var(--paper);border:1.5px solid var(--line);border-radius:14px;padding:14px 16px;cursor:pointer;font-family:inherit;transition:border-color .15s;}
.login-option:hover{border-color:var(--blue);}
.login-option-ico{width:40px;height:40px;border-radius:10px;display:flex;align-items:center;justify-content:center;font-size:1.2rem;flex-shrink:0;}
.login-option strong{display:block;font-size:.92rem;color:var(--navy);}
.login-option span span{display:block;font-size:.78rem;color:#7a8296;font-weight:400;}
.fade-up{opacity:0;transform:translateY(24px);transition:opacity .6s ease, transform .6s ease;}
.fade-up.in-view{opacity:1;transform:translateY(0);}
`;
