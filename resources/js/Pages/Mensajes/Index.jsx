import { useState } from 'react';
import { Link, router, usePage } from '@inertiajs/react';
import Layout from '@/Components/Layout';

const ROLE_COLOR = { TUTOR: '#7c3aed', DOCENTE: '#0891b2', DIRECTOR: '#b45309', SECRETARIO: '#065f46' };

function MensajeRow({ m, tipo, onClick }) {
    const otro   = tipo === 'recibido' ? m.emisor : m.receptor;
    const leido  = tipo === 'recibido' ? !!m.leido_at : true;
    const rolNombre = otro?.role?.nombre ?? '';

    return (
        <div
            onClick={() => onClick(m.id)}
            style={{
                display: 'flex', alignItems: 'flex-start', gap: '1rem',
                padding: '0.875rem 1.25rem', cursor: 'pointer',
                borderBottom: '1px solid #f3f4f6',
                backgroundColor: !leido ? '#f0f9ff' : 'white',
            }}
            onMouseEnter={e => e.currentTarget.style.backgroundColor = '#f9fafb'}
            onMouseLeave={e => e.currentTarget.style.backgroundColor = !leido ? '#f0f9ff' : 'white'}
        >
            {/* Indicador no leído */}
            <div style={{ flexShrink: 0, marginTop: '0.375rem' }}>
                <div style={{
                    width: '8px', height: '8px', borderRadius: '50%',
                    backgroundColor: !leido ? '#3b82f6' : 'transparent',
                }} />
            </div>

            <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.5rem', marginBottom: '0.25rem' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        <span style={{ fontSize: '0.875rem', fontWeight: !leido ? '700' : '500', color: '#111827' }}>
                            {tipo === 'recibido'
                                ? `${m.emisor?.tutor?.apellido ?? m.emisor?.name}, ${m.emisor?.tutor?.nombre ?? ''}`
                                : `${m.receptor?.tutor?.apellido ?? m.receptor?.name}, ${m.receptor?.tutor?.nombre ?? ''}`}
                        </span>
                        {rolNombre && (
                            <span style={{ fontSize: '0.7rem', padding: '1px 6px', borderRadius: '9999px', backgroundColor: ROLE_COLOR[rolNombre] + '1a', color: ROLE_COLOR[rolNombre] ?? '#374151' }}>
                                {rolNombre}
                            </span>
                        )}
                    </div>
                    <span style={{ flexShrink: 0, fontSize: '0.75rem', color: '#9ca3af' }}>
                        {new Date(m.created_at).toLocaleDateString('es-AR', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' })}
                    </span>
                </div>
                <p style={{ margin: 0, fontSize: '0.8375rem', fontWeight: !leido ? '600' : '400', color: '#374151', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                    {m.asunto}
                </p>
                {m.alumno && (
                    <p style={{ margin: '0.15rem 0 0', fontSize: '0.75rem', color: '#9ca3af' }}>
                        📚 Ref: {m.alumno.apellido}, {m.alumno.nombre}
                    </p>
                )}
            </div>
        </div>
    );
}

function ComposeForm({ tutores, onSent }) {
    const { errors } = usePage().props;
    const [form, setForm] = useState({ receptor_id: '', alumno_id: '', asunto: '', contenido: '' });
    const set = (k, v) => setForm(p => ({ ...p, [k]: v }));

    const tutorSeleccionado = tutores.find(t => t.id == form.receptor_id);

    const handleSubmit = () => {
        router.post('/mensajes', form, { onSuccess: () => { setForm({ receptor_id: '', alumno_id: '', asunto: '', contenido: '' }); onSent?.(); } });
    };

    const inp = { width: '100%', padding: '0.625rem 0.75rem', border: '1px solid #d1d5db', borderRadius: '0.5rem', fontSize: '0.875rem', boxSizing: 'border-box' };
    const lbl = (t) => <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: '600', color: '#374151', marginBottom: '0.375rem' }}>{t}</label>;

    return (
        <div style={{ padding: '1.25rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <div>
                {lbl('Destinatario *')}
                <select value={form.receptor_id} onChange={e => { set('receptor_id', e.target.value); set('alumno_id', ''); }} style={inp}>
                    <option value="">Seleccioná un tutor…</option>
                    {tutores.map(t => <option key={t.id} value={t.id}>{t.nombre}</option>)}
                </select>
                {errors?.receptor_id && <p style={{ fontSize: '0.75rem', color: '#dc2626', marginTop: '0.25rem' }}>{errors.receptor_id}</p>}
            </div>

            {tutorSeleccionado?.alumnos?.length > 0 && (
                <div>
                    {lbl('Alumno de referencia (opcional)')}
                    <select value={form.alumno_id} onChange={e => set('alumno_id', e.target.value)} style={inp}>
                        <option value="">Sin alumno específico</option>
                        {tutorSeleccionado.alumnos.map(a => <option key={a.id} value={a.id}>{a.nombre}</option>)}
                    </select>
                </div>
            )}

            <div>
                {lbl('Asunto *')}
                <input value={form.asunto} onChange={e => set('asunto', e.target.value)} placeholder="Asunto del mensaje" style={{ ...inp, borderColor: errors?.asunto ? '#fca5a5' : '#d1d5db' }} />
                {errors?.asunto && <p style={{ fontSize: '0.75rem', color: '#dc2626', marginTop: '0.25rem' }}>{errors.asunto}</p>}
            </div>

            <div>
                {lbl('Mensaje *')}
                <textarea value={form.contenido} onChange={e => set('contenido', e.target.value)} rows={6} placeholder="Escribí tu mensaje aquí…" style={{ ...inp, resize: 'vertical', borderColor: errors?.contenido ? '#fca5a5' : '#d1d5db' }} />
                {errors?.contenido && <p style={{ fontSize: '0.75rem', color: '#dc2626', marginTop: '0.25rem' }}>{errors.contenido}</p>}
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                <button onClick={handleSubmit} style={{ padding: '0.625rem 1.5rem', backgroundColor: '#4f46e5', color: 'white', border: 'none', borderRadius: '0.5rem', fontWeight: '600', fontSize: '0.875rem', cursor: 'pointer' }}>
                    ✉ Enviar mensaje
                </button>
            </div>
        </div>
    );
}

export default function Index() {
    const { recibidos, enviados, tutores, noLeidos, flash } = usePage().props;
    const [tab, setTab] = useState('recibidos');

    const tabStyle = (t) => ({
        padding: '0.625rem 1.25rem', border: 'none', cursor: 'pointer', fontSize: '0.875rem', fontWeight: '500',
        borderBottom: tab === t ? '2px solid #4f46e5' : '2px solid transparent',
        color: tab === t ? '#4f46e5' : '#6b7280', background: 'none',
    });

    const goToMensaje = (id) => router.get(`/mensajes/${id}`);

    return (
        <Layout titulo="Mensajes">
            <div style={{ maxWidth: '900px', margin: '0 auto', padding: '1.5rem' }}>

                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
                    <h1 style={{ fontSize: '1.5rem', fontWeight: '700', color: '#1f2937', margin: 0 }}>
                        ✉ Mensajes
                        {noLeidos > 0 && (
                            <span style={{ marginLeft: '0.5rem', backgroundColor: '#ef4444', color: 'white', padding: '0.15rem 0.5rem', borderRadius: '9999px', fontSize: '0.7rem', fontWeight: '700', verticalAlign: 'middle' }}>
                                {noLeidos}
                            </span>
                        )}
                    </h1>
                </div>

                {flash?.success && (
                    <div style={{ backgroundColor: '#dcfce7', border: '1px solid #86efac', borderRadius: '0.5rem', padding: '0.75rem 1rem', marginBottom: '1rem', color: '#166534', fontSize: '0.875rem' }}>
                        ✓ {flash.success}
                    </div>
                )}

                <div style={{ backgroundColor: 'white', borderRadius: '0.75rem', border: '1px solid #e5e7eb', overflow: 'hidden' }}>
                    {/* Tabs */}
                    <div style={{ display: 'flex', borderBottom: '1px solid #e5e7eb', padding: '0 0.5rem' }}>
                        <button style={tabStyle('recibidos')} onClick={() => setTab('recibidos')}>
                            📥 Recibidos {noLeidos > 0 && `(${noLeidos})`}
                        </button>
                        <button style={tabStyle('enviados')} onClick={() => setTab('enviados')}>
                            📤 Enviados
                        </button>
                        <button style={tabStyle('redactar')} onClick={() => setTab('redactar')}>
                            ✏ Redactar
                        </button>
                    </div>

                    {/* Recibidos */}
                    {tab === 'recibidos' && (
                        recibidos?.data?.length === 0
                            ? <div style={{ padding: '2rem', textAlign: 'center', color: '#9ca3af', fontSize: '0.875rem' }}>No hay mensajes recibidos.</div>
                            : recibidos?.data?.map(m => <MensajeRow key={m.id} m={m} tipo="recibido" onClick={goToMensaje} />)
                    )}

                    {/* Enviados */}
                    {tab === 'enviados' && (
                        enviados?.data?.length === 0
                            ? <div style={{ padding: '2rem', textAlign: 'center', color: '#9ca3af', fontSize: '0.875rem' }}>No hay mensajes enviados.</div>
                            : enviados?.data?.map(m => <MensajeRow key={m.id} m={m} tipo="enviado" onClick={goToMensaje} />)
                    )}

                    {/* Redactar */}
                    {tab === 'redactar' && <ComposeForm tutores={tutores ?? []} onSent={() => setTab('recibidos')} />}
                </div>
            </div>
        </Layout>
    );
}
