import { useState } from 'react';
import { usePage, router } from '@inertiajs/react';

export default function Login() {
    const { errors, flash, esLocal } = usePage().props;

    // Las credenciales de prueba solo se precargan en entorno local
    // (el backend controla esto vía el prop `esLocal`). En producción
    // el formulario arranca vacío.
    const [email,    setEmail]    = useState(esLocal ? 'director@primaria.local' : '');
    const [password, setPassword] = useState(esLocal ? 'password123' : '');
    const [loading,  setLoading]  = useState(false);
    const [showPass, setShowPass] = useState(false);

    const handleSubmit = (e) => {
        e.preventDefault();
        setLoading(true);

        router.post('/login', { email, password }, {
            onError:   () => setLoading(false),
            onSuccess: () => { /* Inertia redirige automaticamente */ },
        });
    };

    /* ── Estilos ── */
    const s = {
        page: {
            minHeight: '100vh',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            backgroundColor: '#f0f4f8',
            fontFamily: 'system-ui, -apple-system, sans-serif',
            padding: '1rem',
        },
        card: {
            backgroundColor: 'white',
            padding: '2.5rem 2rem',
            borderRadius: '0.75rem',
            boxShadow: '0 4px 24px rgba(0,0,0,0.10)',
            width: '100%',
            maxWidth: '400px',
        },
        logo: {
            textAlign: 'center',
            marginBottom: '2rem',
        },
        logoEmoji: {
            fontSize: '2.5rem',
            display: 'block',
            marginBottom: '0.5rem',
        },
        title: {
            fontSize: '1.5rem',
            fontWeight: '700',
            color: '#1f2937',
            margin: 0,
        },
        subtitle: {
            fontSize: '0.875rem',
            color: '#6b7280',
            marginTop: '0.25rem',
        },
        label: {
            display: 'block',
            fontSize: '0.875rem',
            fontWeight: '600',
            marginBottom: '0.375rem',
            color: '#374151',
        },
        input: {
            width: '100%',
            padding: '0.625rem 0.75rem',
            border: '1.5px solid #d1d5db',
            borderRadius: '0.5rem',
            boxSizing: 'border-box',
            fontSize: '0.95rem',
            outline: 'none',
            transition: 'border-color 0.15s',
        },
        inputError: {
            borderColor: '#ef4444',
        },
        fieldWrap: {
            marginBottom: '1.25rem',
        },
        passWrap: {
            position: 'relative',
        },
        passToggle: {
            position: 'absolute',
            right: '0.75rem',
            top: '50%',
            transform: 'translateY(-50%)',
            background: 'none',
            border: 'none',
            cursor: 'pointer',
            color: '#9ca3af',
            fontSize: '0.8rem',
            padding: 0,
        },
        errorMsg: {
            color: '#dc2626',
            fontSize: '0.8rem',
            marginTop: '0.25rem',
        },
        flashInfo: {
            backgroundColor: '#eff6ff',
            border: '1px solid #bfdbfe',
            borderRadius: '0.5rem',
            padding: '0.75rem 1rem',
            fontSize: '0.875rem',
            color: '#1d4ed8',
            marginBottom: '1.25rem',
        },
        flashWarn: {
            backgroundColor: '#fefce8',
            border: '1px solid #fde68a',
            borderRadius: '0.5rem',
            padding: '0.75rem 1rem',
            fontSize: '0.875rem',
            color: '#92400e',
            marginBottom: '1.25rem',
        },
        btn: {
            width: '100%',
            padding: '0.65rem',
            backgroundColor: '#2563eb',
            color: 'white',
            borderRadius: '0.5rem',
            border: 'none',
            cursor: 'pointer',
            fontWeight: '600',
            fontSize: '1rem',
            marginTop: '0.5rem',
            transition: 'background-color 0.15s',
        },
        btnDisabled: {
            backgroundColor: '#93c5fd',
            cursor: 'not-allowed',
        },
        hint: {
            textAlign: 'center',
            marginTop: '1.25rem',
            fontSize: '0.8rem',
            color: '#9ca3af',
        },
    };

    return (
        <div style={s.page}>
            <div style={s.card}>

                {/* Logo */}
                <div style={s.logo}>
                    <span style={s.logoEmoji}>🎓</span>
                    <h1 style={s.title}>Gestion Escolar</h1>
                    <p style={s.subtitle}>Escuela Primaria</p>
                </div>

                {/* Mensaje de sesion expirada / logout por inactividad */}
                {flash?.info && (
                    <div style={s.flashInfo}>
                        ℹ️ {flash.info}
                    </div>
                )}

                {/* Mensaje de exito (ej: contrasena restablecida) */}
                {flash?.success && (
                    <div style={s.flashInfo}>
                        ✅ {flash.success}
                    </div>
                )}

                {/* Formulario */}
                <form onSubmit={handleSubmit}>

                    {/* Email */}
                    <div style={s.fieldWrap}>
                        <label style={s.label}>Email</label>
                        <input
                            type="email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            placeholder="usuario@escuela.edu"
                            style={{ ...s.input, ...(errors?.email ? s.inputError : {}) }}
                            autoComplete="email"
                            required
                        />
                        {errors?.email && (
                            <p style={s.errorMsg}>{errors.email}</p>
                        )}
                    </div>

                    {/* Contrasena */}
                    <div style={s.fieldWrap}>
                        <label style={s.label}>Contrasena</label>
                        <div style={s.passWrap}>
                            <input
                                type={showPass ? 'text' : 'password'}
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                placeholder="••••••••"
                                style={{
                                    ...s.input,
                                    paddingRight: '3.5rem',
                                    ...(errors?.password ? s.inputError : {}),
                                }}
                                autoComplete="current-password"
                                required
                            />
                            <button
                                type="button"
                                style={s.passToggle}
                                onClick={() => setShowPass(v => !v)}
                            >
                                {showPass ? 'Ocultar' : 'Mostrar'}
                            </button>
                        </div>
                        {errors?.password && (
                            <p style={s.errorMsg}>{errors.password}</p>
                        )}
                    </div>

                    {/* Boton */}
                    <button
                        type="submit"
                        disabled={loading}
                        style={{ ...s.btn, ...(loading ? s.btnDisabled : {}) }}
                    >
                        {loading ? 'Ingresando...' : 'Ingresar al sistema'}
                    </button>
                </form>

                {/* Link recuperar contrasena */}
                <p style={{ textAlign: 'center', marginTop: '1rem', fontSize: '0.85rem' }}>
                    <a
                        href="/forgot-password"
                        style={{ color: '#2563eb', textDecoration: 'none' }}
                    >
                        Olvide mi contrasena
                    </a>
                </p>

                {esLocal && <p style={s.hint}>Credenciales de prueba precargadas ☝️</p>}
            </div>
        </div>
    );
}
