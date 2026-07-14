import { useState } from 'react';
import { router, usePage } from '@inertiajs/react';

export default function ForgotPassword() {
    const { flash, errors } = usePage().props;
    const [email, setEmail]     = useState('');
    const [loading, setLoading] = useState(false);

    const handleSubmit = (e) => {
        e.preventDefault();
        setLoading(true);
        router.post('/forgot-password', { email }, {
            onFinish: () => setLoading(false),
        });
    };

    const s = {
        page:  { minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', backgroundColor: '#f0f4f8', fontFamily: 'system-ui, sans-serif', padding: '1rem' },
        card:  { backgroundColor: 'white', padding: '2.5rem 2rem', borderRadius: '0.75rem', boxShadow: '0 4px 24px rgba(0,0,0,0.10)', width: '100%', maxWidth: '400px' },
        label: { display: 'block', fontSize: '0.875rem', fontWeight: '600', marginBottom: '0.375rem', color: '#374151' },
        input: { width: '100%', padding: '0.625rem 0.75rem', border: '1.5px solid #d1d5db', borderRadius: '0.5rem', boxSizing: 'border-box', fontSize: '0.95rem' },
        btn:   { width: '100%', padding: '0.65rem', backgroundColor: '#2563eb', color: 'white', borderRadius: '0.5rem', border: 'none', cursor: 'pointer', fontWeight: '600', fontSize: '1rem', marginTop: '0.5rem' },
        err:   { color: '#dc2626', fontSize: '0.8rem', marginTop: '0.25rem' },
    };

    return (
        <div style={s.page}>
            <div style={s.card}>
                <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
                    <span style={{ fontSize: '2.5rem' }}>🔑</span>
                    <h1 style={{ fontSize: '1.5rem', fontWeight: '700', color: '#1f2937', margin: '0.5rem 0 0.25rem' }}>Recuperar contrasena</h1>
                    <p style={{ color: '#6b7280', fontSize: '0.875rem', margin: 0 }}>
                        Ingresa tu email y te enviaremos un enlace para restablecer tu contrasena (valido 1 hora).
                    </p>
                </div>

                {flash?.success && (
                    <div style={{ backgroundColor: '#dcfce7', color: '#166534', padding: '0.875rem', borderRadius: '0.5rem', marginBottom: '1.25rem', fontSize: '0.875rem' }}>
                        ✅ {flash.success}
                    </div>
                )}

                <form onSubmit={handleSubmit}>
                    <div style={{ marginBottom: '1.25rem' }}>
                        <label style={s.label}>Email institucional</label>
                        <input
                            type="email"
                            value={email}
                            onChange={e => setEmail(e.target.value)}
                            placeholder="usuario@escuela.edu.ar"
                            style={s.input}
                            required
                            autoFocus
                        />
                        {errors?.email && <p style={s.err}>{errors.email}</p>}
                    </div>

                    <button type="submit" disabled={loading} style={{ ...s.btn, opacity: loading ? 0.7 : 1 }}>
                        {loading ? 'Enviando...' : 'Enviar enlace de recuperacion'}
                    </button>
                </form>

                <p style={{ textAlign: 'center', marginTop: '1.25rem', fontSize: '0.875rem' }}>
                    <a href="/login" style={{ color: '#2563eb', textDecoration: 'none' }}>← Volver al login</a>
                </p>
            </div>
        </div>
    );
}
