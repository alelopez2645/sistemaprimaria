import { useState } from 'react';
import { router, usePage } from '@inertiajs/react';

export default function TwoFactorChallenge() {
    const { errors } = usePage().props;
    const [code, setCode]     = useState('');
    const [loading, setLoading] = useState(false);

    const handleSubmit = (e) => {
        e.preventDefault();
        setLoading(true);
        router.post('/two-factor/challenge', { code }, {
            onFinish: () => setLoading(false),
        });
    };

    return (
        <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', backgroundColor: '#f0f4f8', fontFamily: 'system-ui, sans-serif', padding: '1rem' }}>
            <div style={{ backgroundColor: 'white', padding: '2.5rem 2rem', borderRadius: '0.75rem', boxShadow: '0 4px 24px rgba(0,0,0,0.10)', width: '100%', maxWidth: '380px' }}>
                <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
                    <span style={{ fontSize: '2.5rem' }}>🔐</span>
                    <h1 style={{ fontSize: '1.375rem', fontWeight: '700', color: '#1f2937', margin: '0.5rem 0 0.25rem' }}>Verificacion en dos pasos</h1>
                    <p style={{ color: '#6b7280', fontSize: '0.875rem', margin: 0 }}>
                        Ingresa el codigo de 6 digitos de Google Authenticator.
                    </p>
                </div>

                <form onSubmit={handleSubmit}>
                    <input
                        type="text"
                        value={code}
                        onChange={e => setCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                        placeholder="000000"
                        maxLength={6}
                        style={{ width: '100%', padding: '1rem', border: '1.5px solid #d1d5db', borderRadius: '0.5rem', boxSizing: 'border-box', fontSize: '2rem', textAlign: 'center', letterSpacing: '0.75em', fontFamily: 'monospace' }}
                        autoFocus
                    />
                    {errors?.code && <p style={{ color: '#dc2626', fontSize: '0.8rem', marginTop: '0.25rem', textAlign: 'center' }}>{errors.code}</p>}

                    <button
                        type="submit"
                        disabled={loading || code.length !== 6}
                        style={{ width: '100%', padding: '0.75rem', backgroundColor: code.length === 6 ? '#2563eb' : '#93c5fd', color: 'white', borderRadius: '0.5rem', border: 'none', cursor: code.length === 6 ? 'pointer' : 'not-allowed', fontWeight: '600', fontSize: '1rem', marginTop: '1rem' }}
                    >
                        {loading ? 'Verificando...' : 'Verificar'}
                    </button>
                </form>

                <p style={{ textAlign: 'center', marginTop: '1.25rem', fontSize: '0.8rem', color: '#6b7280' }}>
                    <a href="/login" style={{ color: '#2563eb', textDecoration: 'none' }}>Volver al login</a>
                </p>
            </div>
        </div>
    );
}
