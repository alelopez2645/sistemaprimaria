import { useState } from 'react';
import { router, usePage } from '@inertiajs/react';
import Layout from '@/Components/Layout';

const LABEL = { s: (t) => <span style={{ display: 'block', fontSize: '0.8rem', fontWeight: '600', color: '#374151', marginBottom: '0.375rem' }}>{t}</span> };

const inputStyle = {
    width: '100%', padding: '0.625rem 0.75rem', border: '1px solid #d1d5db',
    borderRadius: '0.5rem', fontSize: '0.875rem', color: '#111827',
    backgroundColor: 'white', boxSizing: 'border-box',
};

const errorStyle = { fontSize: '0.75rem', color: '#dc2626', marginTop: '0.25rem' };

export default function Create() {
    const { secciones, errors: serverErrors } = usePage().props;

    const [form, setForm] = useState({
        titulo: '',
        cuerpo: '',
        tipo: 'circular',
        alcance: 'institucional',
        grado_alcance: '',
        seccion_id: '',
        requiere_confirmacion: true,
        publicar_ahora: true,
    });
    const [adjunto, setAdjunto] = useState(null);
    const [submitting, setSubmitting] = useState(false);
    const errors = serverErrors ?? {};

    const set = (field, value) => setForm(prev => ({ ...prev, [field]: value }));

    const handleSubmit = () => {
        setSubmitting(true);
        const data = new FormData();
        Object.entries(form).forEach(([k, v]) => data.append(k, v === true ? '1' : v === false ? '0' : v));
        if (adjunto) data.append('adjunto', adjunto);

        router.post('/comunicados', data, {
            forceFormData: true,
            onFinish: () => setSubmitting(false),
        });
    };

    const tipoColors = {
        circular: { bg: '#eff6ff', border: '#93c5fd', text: '#1d4ed8' },
        aviso:    { bg: '#fffbeb', border: '#fcd34d', text: '#92400e' },
        urgente:  { bg: '#fef2f2', border: '#fca5a5', text: '#991b1b' },
    };

    return (
        <Layout titulo="Nuevo comunicado">
            <div style={{ maxWidth: '780px', margin: '0 auto', padding: '1.5rem' }}>

                {/* Header */}
                <div style={{ marginBottom: '1.5rem' }}>
                    <h1 style={{ fontSize: '1.375rem', fontWeight: '700', color: '#1f2937', margin: 0 }}>
                        📢 Nuevo comunicado
                    </h1>
                    <p style={{ color: '#6b7280', fontSize: '0.875rem', marginTop: '0.25rem' }}>
                        Completá los datos y elegí si publicarlo ahora o guardarlo como borrador.
                    </p>
                </div>

                <div style={{ backgroundColor: 'white', borderRadius: '0.75rem', border: '1px solid #e5e7eb', overflow: 'hidden' }}>

                    {/* ── Tipo de comunicado ─── */}
                    <section style={{ padding: '1.25rem 1.5rem', borderBottom: '1px solid #f3f4f6' }}>
                        <p style={{ fontSize: '0.75rem', fontWeight: '600', color: '#6b7280', textTransform: 'uppercase', letterSpacing: '0.05em', margin: '0 0 0.875rem' }}>
                            Tipo de comunicado
                        </p>
                        <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
                            {[
                                { v: 'circular', l: '📋 Circular', desc: 'Comunicación general' },
                                { v: 'aviso',    l: '📌 Aviso',    desc: 'Recordatorio o novedad' },
                                { v: 'urgente',  l: '🚨 Urgente',  desc: 'Atención inmediata' },
                            ].map(({ v, l, desc }) => {
                                const c = tipoColors[v];
                                const sel = form.tipo === v;
                                return (
                                    <button key={v} onClick={() => set('tipo', v)} style={{
                                        flex: '1', minWidth: '140px', padding: '0.75rem 1rem', borderRadius: '0.5rem', cursor: 'pointer', textAlign: 'left',
                                        backgroundColor: sel ? c.bg : 'white',
                                        border: `2px solid ${sel ? c.border : '#e5e7eb'}`,
                                        color: sel ? c.text : '#374151',
                                        transition: 'all 0.15s',
                                    }}>
                                        <div style={{ fontWeight: '600', fontSize: '0.875rem' }}>{l}</div>
                                        <div style={{ fontSize: '0.75rem', marginTop: '0.2rem', opacity: 0.75 }}>{desc}</div>
                                    </button>
                                );
                            })}
                        </div>
                    </section>

                    {/* ── Contenido ─── */}
                    <section style={{ padding: '1.25rem 1.5rem', borderBottom: '1px solid #f3f4f6' }}>
                        <p style={{ fontSize: '0.75rem', fontWeight: '600', color: '#6b7280', textTransform: 'uppercase', letterSpacing: '0.05em', margin: '0 0 0.875rem' }}>
                            Contenido
                        </p>
                        <div style={{ marginBottom: '1rem' }}>
                            {LABEL.s('Título *')}
                            <input
                                value={form.titulo}
                                onChange={e => set('titulo', e.target.value)}
                                placeholder="Ej: Reunión de padres — 4° B"
                                style={{ ...inputStyle, borderColor: errors.titulo ? '#fca5a5' : '#d1d5db' }}
                            />
                            {errors.titulo && <p style={errorStyle}>{errors.titulo}</p>}
                        </div>
                        <div>
                            {LABEL.s('Cuerpo del comunicado *')}
                            <textarea
                                value={form.cuerpo}
                                onChange={e => set('cuerpo', e.target.value)}
                                placeholder="Redactá el comunicado aquí..."
                                rows={7}
                                style={{ ...inputStyle, resize: 'vertical', borderColor: errors.cuerpo ? '#fca5a5' : '#d1d5db' }}
                            />
                            {errors.cuerpo && <p style={errorStyle}>{errors.cuerpo}</p>}
                        </div>
                    </section>

                    {/* ── Alcance ─── */}
                    <section style={{ padding: '1.25rem 1.5rem', borderBottom: '1px solid #f3f4f6' }}>
                        <p style={{ fontSize: '0.75rem', fontWeight: '600', color: '#6b7280', textTransform: 'uppercase', letterSpacing: '0.05em', margin: '0 0 0.875rem' }}>
                            Destinatarios
                        </p>
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '0.75rem', marginBottom: '1rem' }}>
                            {[
                                { v: 'institucional', l: '🏫 Toda la institución', desc: 'Todos los tutores' },
                                { v: 'grado',         l: '📚 Un grado',            desc: 'Tutores de ese grado' },
                                { v: 'seccion',       l: '🏛 Una sección',         desc: 'Tutores de esa sección' },
                            ].map(({ v, l, desc }) => {
                                const sel = form.alcance === v;
                                return (
                                    <button key={v} onClick={() => set('alcance', v)} style={{
                                        padding: '0.75rem', borderRadius: '0.5rem', cursor: 'pointer', textAlign: 'left',
                                        backgroundColor: sel ? '#eff6ff' : 'white',
                                        border: `2px solid ${sel ? '#93c5fd' : '#e5e7eb'}`,
                                        color: sel ? '#1d4ed8' : '#374151',
                                    }}>
                                        <div style={{ fontWeight: '600', fontSize: '0.8rem' }}>{l}</div>
                                        <div style={{ fontSize: '0.7rem', marginTop: '0.15rem', opacity: 0.7 }}>{desc}</div>
                                    </button>
                                );
                            })}
                        </div>

                        {form.alcance === 'grado' && (
                            <div>
                                {LABEL.s('Grado *')}
                                <select
                                    value={form.grado_alcance}
                                    onChange={e => set('grado_alcance', e.target.value)}
                                    style={{ ...inputStyle, borderColor: errors.grado_alcance ? '#fca5a5' : '#d1d5db' }}
                                >
                                    <option value="">Seleccioná un grado…</option>
                                    {[1,2,3,4,5,6,7].map(g => <option key={g} value={g}>{g}° grado</option>)}
                                </select>
                                {errors.grado_alcance && <p style={errorStyle}>{errors.grado_alcance}</p>}
                            </div>
                        )}

                        {form.alcance === 'seccion' && (
                            <div>
                                {LABEL.s('Sección *')}
                                <select
                                    value={form.seccion_id}
                                    onChange={e => set('seccion_id', e.target.value)}
                                    style={{ ...inputStyle, borderColor: errors.seccion_id ? '#fca5a5' : '#d1d5db' }}
                                >
                                    <option value="">Seleccioná una sección…</option>
                                    {(secciones ?? []).map(s => <option key={s.id} value={s.id}>{s.label}</option>)}
                                </select>
                                {errors.seccion_id && <p style={errorStyle}>{errors.seccion_id}</p>}
                            </div>
                        )}
                    </section>

                    {/* ── Opciones ─── */}
                    <section style={{ padding: '1.25rem 1.5rem', borderBottom: '1px solid #f3f4f6' }}>
                        <p style={{ fontSize: '0.75rem', fontWeight: '600', color: '#6b7280', textTransform: 'uppercase', letterSpacing: '0.05em', margin: '0 0 0.875rem' }}>
                            Opciones
                        </p>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                            <label style={{ display: 'flex', alignItems: 'flex-start', gap: '0.75rem', cursor: 'pointer' }}>
                                <input
                                    type="checkbox"
                                    checked={form.requiere_confirmacion}
                                    onChange={e => set('requiere_confirmacion', e.target.checked)}
                                    style={{ marginTop: '2px', width: '16px', height: '16px', flexShrink: 0 }}
                                />
                                <div>
                                    <span style={{ fontSize: '0.875rem', fontWeight: '500', color: '#111827' }}>
                                        Requiere confirmación de lectura
                                    </span>
                                    <p style={{ fontSize: '0.75rem', color: '#6b7280', margin: '0.1rem 0 0' }}>
                                        Los tutores verán un botón "Confirmar lectura" en el portal.
                                    </p>
                                </div>
                            </label>
                            <div>
                                {LABEL.s('Adjunto PDF (opcional, máx. 5 MB)')}
                                <input
                                    type="file"
                                    accept=".pdf"
                                    onChange={e => setAdjunto(e.target.files[0] ?? null)}
                                    style={{ ...inputStyle, padding: '0.5rem' }}
                                />
                                {errors.adjunto && <p style={errorStyle}>{errors.adjunto}</p>}
                            </div>
                        </div>
                    </section>

                    {/* ── Acciones ─── */}
                    <section style={{ padding: '1.25rem 1.5rem', backgroundColor: '#f9fafb', display: 'flex', justifyContent: 'flex-end', gap: '0.75rem' }}>
                        <button
                            onClick={() => { set('publicar_ahora', false); handleSubmit(); }}
                            disabled={submitting}
                            style={{
                                padding: '0.625rem 1.25rem', borderRadius: '0.5rem', border: '1px solid #d1d5db',
                                backgroundColor: 'white', color: '#374151', fontSize: '0.875rem', fontWeight: '500', cursor: submitting ? 'not-allowed' : 'pointer',
                            }}
                        >
                            💾 Guardar borrador
                        </button>
                        <button
                            onClick={() => { set('publicar_ahora', true); handleSubmit(); }}
                            disabled={submitting}
                            style={{
                                padding: '0.625rem 1.5rem', borderRadius: '0.5rem', border: 'none',
                                backgroundColor: submitting ? '#a5b4fc' : '#4f46e5', color: 'white',
                                fontSize: '0.875rem', fontWeight: '600', cursor: submitting ? 'not-allowed' : 'pointer',
                            }}
                        >
                            {submitting ? 'Enviando…' : '📢 Publicar ahora'}
                        </button>
                    </section>
                </div>
            </div>
        </Layout>
    );
}
