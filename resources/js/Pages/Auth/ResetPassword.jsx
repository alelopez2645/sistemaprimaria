import { useState } from 'react';
import { router, usePage } from '@inertiajs/react';

export default function ResetPassword() {
    const { token, email: emailProp, errors } = usePage().props;
    const [email,    setEmail]    = useState(emailProp || '');
    const [password, setPassword] = useState('');
    const [confirm,  setConfirm]  = useState('');
    const [loading,  setLoading]  = useState(false);

    const handleSubmit = (e) => {
        e.preventDefault();
        setLoading(true);
        router.post('/reset-password', {
            token,
            email,
            password,
            password_confirmation: confirm,
        }, {
            onFinish: () => setLoading(false),
        });
    };

    const s = {
        page:  { minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', backgroundColor: '#f0f4f8', fontFamily: 'system-ui, sans-serif', padding: '1rem' },
        card:  { backgroundColor: 'white', padding: '2.5rem 2rem', borderRadius: '0.75rem', boxShadow: '0 4px 24px rgba(0,0,0,0.10)', width: '100%', maxWidth: '400px' },
        label: { display: 'block', fontSize: '0.875rem', fontWeight: '600', marginBottom: '0.375rem', color: '#374151' },
        input: { width: '100%', padding: '0.625rem 0.75rem', border: '1.5px solid #d1d5db', borderRadius: '0.5rem', boxSizing: 'border-box', fontSize: '0.95rem' },
        field: { marginBottom: '1.25rem' },
        btn:   { width: '100%', padding: '0.65rem', backgroundColor: '#2563eb', color: 'white', borderRadius: '0.5rem', border: 'none', cursor: 'pointer', fontWeight: '600', fontSize: '1rem', marginTop: '0.5rem' },
        err:   { color: '#dc2626', fontSize: '0.8rem', marginTop: '0.25rem' },
    };

    return (
        <div style={s.page}>
            <div style={s.card}>
                <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
                    <span style={{ fontSize: '2.5rem' }}>🔐</span>
                    <h1 style={{ fontSize: '1.5rem', fontWeight: '700', color: '#1f2937', margin: '0.5rem 0 0' }}>Nueva contrasena</h1>
                </div>

                <form onSubmit={handleSubmit}>
                    <div style={s.field}>
                        <label style={s.label}>Email</label>
                        <input type="email" value={email} onChange={e => setEmail(e.target.value)} style={s.input} required />
                        {errors?.email && <p style={s.err}>{errors.email}</p>}
                    </div>

                    <div style={s.field}>
                        <label style={s.label}>Nueva contrasena (minimo 8 caracteres)</label>
                        <input type="password" value={password} onChange={e => setPassword(e.target.value)} style={s.input} required minLength={8} />
                        {errors?.password && <p style={s.err}>{errors.password}</p>}
                    </div>

                    <div style={s.field}>
                        <label style={s.label}>Confirmar contrasena</label>
                        <input type="password" value={confirm} onChange={e => setConfirm(e.target.value)} style={s.input} required />
                    </div>

                    <button type="submit" disabled={loading} style={{ ...s.btn, opacity: loading ? 0.7 : 1 }}>
                        {loading ? 'Guardando...' : 'Restablecer contrasena'}
                    </button>
                </form>
            </div>
        </div>
    );
}
