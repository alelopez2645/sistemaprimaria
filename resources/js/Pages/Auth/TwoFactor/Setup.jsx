import { useState } from 'react';
import { router, usePage } from '@inertiajs/react';
// FIX: ruta corregida — el archivo está en Pages/Auth/TwoFactor/, necesita subir 3 niveles
import Layout from '../../../Components/Layout';

export default function TwoFactorSetup() {
    const { qrCodeUrl, secret, errors } = usePage().props;
    const [code, setCode]       = useState('');
    const [loading, setLoading] = useState(false);

    const handleConfirm = (e) => {
        e.preventDefault();
        setLoading(true);
        router.post('/two-factor/confirm', { code }, {
            onFinish: () => setLoading(false),
        });
    };

    return (
        <Layout titulo="Configurar 2FA" volver="/perfil">
            <div style={{ maxWidth: '520px', margin: '0 auto' }}>
                <div style={{ backgroundColor: 'white', borderRadius: '0.75rem', padding: '2rem', boxShadow: '0 1px 4px rgba(0,0,0,0.08)' }}>
                    <h2 style={{ fontSize: '1.25rem', fontWeight: '700', color: '#1f2937', marginBottom: '0.5rem' }}>
                        Autenticacion de dos factores
                    </h2>
                    <p style={{ color: '#6b7280', fontSize: '0.875rem', marginBottom: '1.5rem' }}>
                        Escaneá el codigo QR con Google Authenticator y luego ingresa el codigo de 6 digitos para confirmar.
                    </p>

                    <div style={{ backgroundColor: '#f8fafc', borderRadius: '0.5rem', padding: '1rem', marginBottom: '1.5rem', fontSize: '0.875rem', color: '#374151' }}>
                        <p style={{ margin: '0 0 0.5rem', fontWeight: '600' }}>Pasos:</p>
                        <ol style={{ margin: 0, paddingLeft: '1.25rem', lineHeight: 1.8 }}>
                            <li>Instala <strong>Google Authenticator</strong> en tu celular.</li>
                            <li>Tocá el "+" y elegí <strong>"Escanear codigo QR"</strong>.</li>
                            <li>Escaneá el codigo de abajo.</li>
                            <li>Ingresa el codigo de 6 digitos que aparece en la app.</li>
                        </ol>
                    </div>

                    <div style={{ textAlign: 'center', marginBottom: '1.5rem' }}>
                        {qrCodeUrl ? (
                            <img
                                src={`https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${encodeURIComponent(qrCodeUrl)}`}
                                alt="QR Code 2FA"
                                style={{ border: '8px solid white', boxShadow: '0 2px 8px rgba(0,0,0,0.12)', borderRadius: '0.5rem' }}
                            />
                        ) : (
                            <div style={{ width: '200px', height: '200px', backgroundColor: '#f3f4f6', margin: '0 auto', borderRadius: '0.5rem', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#9ca3af' }}>
                                QR no disponible
                            </div>
                        )}
                        <p style={{ marginTop: '0.75rem', fontSize: '0.75rem', color: '#9ca3af' }}>
                            Clave manual: <code style={{ backgroundColor: '#f3f4f6', padding: '0.125rem 0.375rem', borderRadius: '0.25rem', fontFamily: 'monospace' }}>{secret}</code>
                        </p>
                    </div>

                    <form onSubmit={handleConfirm}>
                        <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: '600', marginBottom: '0.375rem', color: '#374151' }}>
                            Codigo de verificacion
                        </label>
                        <input
                            type="text"
                            value={code}
                            onChange={e => setCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                            placeholder="123456"
                            maxLength={6}
                            style={{ width: '100%', padding: '0.75rem', border: '1.5px solid #d1d5db', borderRadius: '0.5rem', boxSizing: 'border-box', fontSize: '1.5rem', textAlign: 'center', letterSpacing: '0.5em', fontFamily: 'monospace' }}
                            autoFocus
                        />
                        {errors?.code && <p style={{ color: '#dc2626', fontSize: '0.8rem', marginTop: '0.25rem' }}>{errors.code}</p>}

                        <button
                            type="submit"
                            disabled={loading || code.length !== 6}
                            style={{ width: '100%', padding: '0.65rem', backgroundColor: code.length === 6 ? '#2563eb' : '#93c5fd', color: 'white', borderRadius: '0.5rem', border: 'none', cursor: code.length === 6 ? 'pointer' : 'not-allowed', fontWeight: '600', fontSize: '1rem', marginTop: '1rem' }}
                        >
                            {loading ? 'Verificando...' : 'Activar 2FA'}
                        </button>
                    </form>
                </div>
            </div>
        </Layout>
    );
}