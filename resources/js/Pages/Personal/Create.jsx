import { useState } from 'react';
import { Link, router, usePage } from '@inertiajs/react';
import Layout from '../../Components/Layout';

export default function Create() {
    const { roles, errors } = usePage().props;
    const [form, setForm] = useState({
        nombre: '', apellido: '', dni: '', email: '', tipo: 'docente',
        cargo: '', titulo: '', cupof: '', funcion: '', condicion_laboral: '',
        fecha_ingreso: '', fecha_baja: '', observaciones: '', role_id: '',
    });
    const [loading, setLoading] = useState(false);

    const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

    const handleSubmit = (e) => {
        e.preventDefault();
        setLoading(true);
        router.post('/personal', form, { onError: () => setLoading(false) });
    };

    const s = {
        label: { display: 'block', fontSize: '0.8125rem', fontWeight: '600', color: '#374151', marginBottom: '0.375rem' },
        input: { width: '100%', padding: '0.5rem 0.75rem', border: '1.5px solid #d1d5db', borderRadius: '0.5rem', boxSizing: 'border-box', fontSize: '0.875rem' },
        err:   { color: '#dc2626', fontSize: '0.75rem', marginTop: '0.2rem' },
        field: { marginBottom: '1rem' },
    };

    const Field = ({ label, name, type = 'text', placeholder, required, children, full }) => (
        <div style={{ ...s.field, gridColumn: full ? '1 / -1' : undefined }}>
            <label style={s.label}>{label}{required && ' *'}</label>
            {children || (type === 'textarea'
                ? <textarea value={form[name]} onChange={e => set(name, e.target.value)} placeholder={placeholder} rows={3} style={{ ...s.input, resize: 'vertical', borderColor: errors?.[name] ? '#ef4444' : '#d1d5db' }} />
                : <input type={type} value={form[name]} onChange={e => set(name, e.target.value)} placeholder={placeholder} style={{ ...s.input, borderColor: errors?.[name] ? '#ef4444' : '#d1d5db' }} required={required} />
            )}
            {errors?.[name] && <p style={s.err}>{errors[name]}</p>}
        </div>
    );

    const esDocente = form.tipo === 'docente';

    return (
        <Layout titulo="Nuevo Personal" volver="/personal">
            <div style={{ maxWidth: '680px' }}>
                <div style={{ backgroundColor: 'white', borderRadius: '0.75rem', padding: '2rem', boxShadow: '0 1px 4px rgba(0,0,0,0.08)' }}>
                    <h2 style={{ margin: '0 0 1.5rem', fontSize: '1.125rem', fontWeight: '700', color: '#111827' }}>Datos del nuevo personal</h2>

                    <form onSubmit={handleSubmit}>
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0 1rem' }}>
                            <Field label="Nombre" name="nombre" required />
                            <Field label="Apellido" name="apellido" required />
                            <Field label="DNI" name="dni" placeholder="12345678" required />
                            <Field label="Email" name="email" type="email" placeholder="usuario@escuela.edu.ar" required />

                            <Field label="Tipo de personal" name="tipo" required>
                                <select value={form.tipo} onChange={e => { set('tipo', e.target.value); set('condicion_laboral', ''); }} style={s.input}>
                                    <option value="docente">Docente</option>
                                    <option value="no_docente">No Docente</option>
                                </select>
                            </Field>
                            <Field label="Rol" name="role_id" required>
                                <select value={form.role_id} onChange={e => set('role_id', e.target.value)} style={{ ...s.input, borderColor: errors?.role_id ? '#ef4444' : '#d1d5db' }} required>
                                    <option value="">Seleccionar rol...</option>
                                    {roles?.map(r => <option key={r.id} value={r.id}>{r.nombre}</option>)}
                                </select>
                                {errors?.role_id && <p style={s.err}>{errors.role_id}</p>}
                            </Field>

                            <Field label={esDocente ? 'Titulo' : 'Cargo'} name={esDocente ? 'titulo' : 'cargo'} placeholder={esDocente ? 'Ej: Profesor de Matematica' : 'Ej: Secretario/a'} required />

                            {esDocente ? (
                                <Field label="CUPOF" name="cupof" placeholder="Numero de CUPOF" required />
                            ) : (
                                <Field label="Funcion" name="funcion" required>
                                    <select value={form.funcion} onChange={e => set('funcion', e.target.value)} style={{ ...s.input, borderColor: errors?.funcion ? '#ef4444' : '#d1d5db' }} required>
                                        <option value="">Seleccionar...</option>
                                        <option value="administrativo">Administrativo</option>
                                        <option value="servicios_generales">Servicios Generales</option>
                                        <option value="otros">Otros</option>
                                    </select>
                                </Field>
                            )}

                            <Field label="Situacion de revista" name="condicion_laboral" required>
                                <select value={form.condicion_laboral} onChange={e => set('condicion_laboral', e.target.value)} style={{ ...s.input, borderColor: errors?.condicion_laboral ? '#ef4444' : '#d1d5db' }} required>
                                    <option value="">Seleccionar...</option>
                                    {esDocente ? (
                                        <>
                                            <option value="titular">Titular</option>
                                            <option value="reemplazante">Reemplazante</option>
                                            <option value="provisional">Provisional</option>
                                        </>
                                    ) : (
                                        <>
                                            <option value="titular">Titular</option>
                                            <option value="contratado">Contratado</option>
                                            <option value="otros">Otros</option>
                                        </>
                                    )}
                                </select>
                            </Field>
                            <Field label="Fecha de alta" name="fecha_ingreso" type="date" required />

                            <Field label="Fecha de baja" name="fecha_baja" type="date" />
                        </div>

                        <Field label="Observaciones" name="observaciones" type="textarea" placeholder="Notas adicionales sobre este agente..." full />

                        <div style={{ display: 'flex', gap: '0.75rem', marginTop: '1.5rem' }}>
                            <button type="submit" disabled={loading} style={{ backgroundColor: loading ? '#93c5fd' : '#2563eb', color: 'white', padding: '0.625rem 1.5rem', borderRadius: '0.5rem', border: 'none', cursor: loading ? 'not-allowed' : 'pointer', fontWeight: '600' }}>
                                {loading ? 'Guardando...' : 'Guardar Personal'}
                            </button>
                            <Link href="/personal" style={{ backgroundColor: '#f3f4f6', color: '#374151', padding: '0.625rem 1.5rem', borderRadius: '0.5rem', textDecoration: 'none', fontWeight: '600' }}>Cancelar</Link>
                        </div>
                    </form>
                </div>
            </div>
        </Layout>
    );
}
