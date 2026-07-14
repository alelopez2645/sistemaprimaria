import { useState } from 'react';
import { router, usePage } from '@inertiajs/react';
import Layout from '../../Components/Layout';

export default function Perfil() {
    const { auth, flash, errors, twoFactor } = usePage().props;
    const user = auth?.user;

    const [passForm, setPassForm] = useState({ current_password: '', password: '', password_confirmation: '' });
    const [loadingPass, setLoadingPass] = useState(false);
    const [loadingDesactivar, setLoadingDesactivar] = useState(false);
    const [passDesactivar, setPassDesactivar] = useState('');

    const cambiarPassword = (e) => {
        e.preventDefault();
        setLoadingPass(true);
        router.put('/perfil/password', passForm, {
            onFinish: () => { setLoadingPass(false); setPassForm({ current_password: '', password: '', password_confirmation: '' }); },
        });
    };

    const desactivar2FA = (e) => {
        e.preventDefault();
        if (!confirm('Desactivar el 2FA reduce la seguridad de tu cuenta. Continuar?')) return;
        setLoadingDesactivar(true);
        router.delete('/two-factor', { data: { password: passDesactivar } }, {
            onFinish: () => { setLoadingDesactivar(false); setPassDesactivar(''); },
        });
    };

    const s = {
        card:    { backgroundColor: 'white', borderRadius: '0.75rem', padding: '1.5rem', boxShadow: '0 1px 4px rgba(0,0,0,0.08)', marginBottom: '1.5rem' },
        titulo:  { fontSize: '1rem', fontWeight: '700', color: '#1f2937', marginBottom: '1.25rem', paddingBottom: '0.75rem', borderBottom: '1px solid #f3f4f6' },
        label:   { display: 'block', fontSize: '0.8125rem', fontWeight: '600', color: '#374151', marginBottom: '0.375rem' },
        input:   { width: '100%', padding: '0.5rem 0.75rem', border: '1.5px solid #d1d5db', borderRadius: '0.5rem', boxSizing: 'border-box', fontSize: '0.9rem' },
        field:   { marginBottom: '1rem' },
        btn:     { padding: '0.5rem 1.25rem', backgroundColor: '#2563eb', color: 'white', border: 'none', borderRadius: '0.5rem', cursor: 'pointer', fontWeight: '600', fontSize: '0.875rem' },
        btnRojo: { padding: '0.5rem 1.25rem', backgroundColor: '#dc2626', color: 'white', border: 'none', borderRadius: '0.5rem', cursor: 'pointer', fontWeight: '600', fontSize: '0.875rem' },
        btnVerde:{ padding: '0.5rem 1.25rem', backgroundColor: '#16a34a', color: 'white', border: 'none', borderRadius: '0.5rem', cursor: 'pointer', fontWeight: '600', fontSize: '0.875rem' },
        err:     { color: '#dc2626', fontSize: '0.75rem', marginTop: '0.2rem' },
        dato:    { display: 'flex', justifyContent: 'space-between', padding: '0.5rem 0', borderBottom: '1px solid #f9fafb', fontSize: '0.875rem' },
    };

    const puedeUsar2FA = ['DIRECTOR', 'SECRETARIO', 'ADMIN_TI'].includes(user?.role?.nombre);

    return (
        <Layout titulo="Mi Perfil" volver="/dashboard">
            <div style={{ maxWidth: '680px', margin: '0 auto' }}>

                {/* Datos del usuario */}
                <div style={s.card}>
                    <p style={s.titulo}>Informacion de la cuenta</p>
                    <div style={s.dato}><span style={{ color: '#6b7280' }}>Nombre</span><span style={{ fontWeight: '500' }}>{user?.name}</span></div>
                    <div style={s.dato}><span style={{ color: '#6b7280' }}>Email</span><span>{user?.email}</span></div>
                    <div style={s.dato}><span style={{ color: '#6b7280' }}>Rol</span>
                        <span style={{ backgroundColor: '#eff6ff', color: '#1d4ed8', padding: '0.125rem 0.625rem', borderRadius: '9999px', fontSize: '0.75rem', fontWeight: '700' }}>
                            {user?.role?.nombre}
                        </span>
                    </div>
                    <div style={{ ...s.dato, border: 'none' }}><span style={{ color: '#6b7280' }}>Ultimo acceso</span><span>{user?.ultimo_acceso ? new Date(user.ultimo_acceso).toLocaleString('es-AR') : 'Primera sesion'}</span></div>
                </div>

                {/* Cambiar contrasena */}
                <div style={s.card}>
                    <p style={s.titulo}>Cambiar contrasena</p>
                    <form onSubmit={cambiarPassword}>
                        <div style={s.field}>
                            <label style={s.label}>Contrasena actual</label>
                            <input type="password" value={passForm.current_password} onChange={e => setPassForm(f => ({ ...f, current_password: e.target.value }))} style={s.input} required />
                            {errors?.current_password && <p style={s.err}>{errors.current_password}</p>}
                        </div>
                        <div style={s.field}>
                            <label style={s.label}>Nueva contrasena (minimo 8 caracteres)</label>
                            <input type="password" value={passForm.password} onChange={e => setPassForm(f => ({ ...f, password: e.target.value }))} style={s.input} required minLength={8} />
                            {errors?.password && <p style={s.err}>{errors.password}</p>}
                        </div>
                        <div style={s.field}>
                            <label style={s.label}>Confirmar nueva contrasena</label>
                            <input type="password" value={passForm.password_confirmation} onChange={e => setPassForm(f => ({ ...f, password_confirmation: e.target.value }))} style={s.input} required />
                        </div>
                        <button type="submit" disabled={loadingPass} style={s.btn}>
                            {loadingPass ? 'Guardando...' : 'Cambiar contrasena'}
                        </button>
                    </form>
                </div>

                {/* 2FA — solo para roles habilitados */}
                {puedeUsar2FA && (
                    <div style={s.card}>
                        <p style={s.titulo}>Autenticacion de dos factores (2FA)</p>

                        {twoFactor?.habilitado ? (
                            <div>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1.25rem', backgroundColor: '#f0fdf4', padding: '0.875rem', borderRadius: '0.5rem' }}>
                                    <span style={{ fontSize: '1.5rem' }}>✅</span>
                                    <div>
                                        <p style={{ margin: 0, fontWeight: '600', color: '#166534', fontSize: '0.875rem' }}>2FA activado</p>
                                        <p style={{ margin: 0, color: '#166534', fontSize: '0.75rem' }}>Tu cuenta esta protegida con Google Authenticator.</p>
                                    </div>
                                </div>
                                <form onSubmit={desactivar2FA}>
                                    <div style={s.field}>
                                        <label style={s.label}>Ingresa tu contrasena para desactivar</label>
                                        <input type="password" value={passDesactivar} onChange={e => setPassDesactivar(e.target.value)} style={s.input} required />
                                    </div>
                                    <button type="submit" disabled={loadingDesactivar} style={s.btnRojo}>
                                        {loadingDesactivar ? 'Desactivando...' : 'Desactivar 2FA'}
                                    </button>
                                </form>
                            </div>
                        ) : (
                            <div>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1.25rem', backgroundColor: '#fef9c3', padding: '0.875rem', borderRadius: '0.5rem' }}>
                                    <span style={{ fontSize: '1.5rem' }}>⚠️</span>
                                    <div>
                                        <p style={{ margin: 0, fontWeight: '600', color: '#854d0e', fontSize: '0.875rem' }}>2FA no activado</p>
                                        <p style={{ margin: 0, color: '#854d0e', fontSize: '0.75rem' }}>Recomendamos activarlo para mayor seguridad de tu cuenta.</p>
                                    </div>
                                </div>
                                <a href="/two-factor/setup">
                                    <button type="button" style={s.btnVerde}>Activar 2FA con Google Authenticator</button>
                                </a>
                            </div>
                        )}
                    </div>
                )}
            </div>
        </Layout>
    );
}
