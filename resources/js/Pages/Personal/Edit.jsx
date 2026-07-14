import { useRef, useState } from 'react';
import { Link, router, usePage } from '@inertiajs/react';
import Layout from '../../Components/Layout';

export default function Edit() {
    const { personal, roles, errors } = usePage().props;
    const esDocente = personal.tipo === 'docente';

    const [form, setForm] = useState({
        nombre:             personal.nombre,
        apellido:           personal.apellido,
        email:              personal.usuario?.email,
        cargo:              personal.cargo  || '',
        titulo:             personal.titulo || '',
        cupof:              personal.cupof || '',
        funcion:            personal.funcion || '',
        condicion_laboral:  personal.condicion_laboral || '',
        situacion_revista:  personal.situacion_revista,
        fecha_baja:         personal.fecha_baja ? personal.fecha_baja.substring(0, 10) : '',
        domicilio:          personal.domicilio || '',
        telefono:           personal.telefono || '',
        email_personal:     personal.email_personal || '',
        datos_medicos:      personal.datos_medicos || '',
        observaciones:      personal.observaciones || '',
        role_id:            personal.usuario?.role_id,
    });
    const [loading, setLoading] = useState(false);

    const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

    const handleSubmit = (e) => {
        e.preventDefault();
        setLoading(true);
        router.put(`/personal/${personal.id}`, form, { onError: () => setLoading(false) });
    };

    const s = {
        label: { display: 'block', fontSize: '0.8125rem', fontWeight: '600', color: '#374151', marginBottom: '0.375rem' },
        input: { width: '100%', padding: '0.5rem 0.75rem', border: '1.5px solid #d1d5db', borderRadius: '0.5rem', boxSizing: 'border-box', fontSize: '0.875rem' },
        err:   { color: '#dc2626', fontSize: '0.75rem', marginTop: '0.2rem' },
        field: { marginBottom: '1rem' },
    };

    return (
        <Layout titulo="Editar Personal" volver={`/personal/${personal.id}`}>
            <div style={{ width: '100%' }}>
                <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 2fr) minmax(0, 1fr)', gap: '1.25rem', alignItems: 'start' }}>

                    <div style={{ backgroundColor: 'white', borderRadius: '0.75rem', padding: '2rem', boxShadow: '0 1px 4px rgba(0,0,0,0.08)' }}>
                        <h2 style={{ margin: '0 0 0.375rem', fontSize: '1.125rem', fontWeight: '700', color: '#111827' }}>Editar: {personal.apellido}, {personal.nombre}</h2>
                        <p style={{ margin: '0 0 1.5rem', color: '#6b7280', fontSize: '0.875rem' }}>
                            Legajo: <code style={{ backgroundColor: '#f3f4f6', padding: '0.125rem 0.375rem', borderRadius: '0.25rem' }}>{personal.legajo}</code>
                            {' · '}DNI: <code style={{ backgroundColor: '#f3f4f6', padding: '0.125rem 0.375rem', borderRadius: '0.25rem' }}>{personal.dni}</code>
                        </p>

                        <form onSubmit={handleSubmit}>
                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0 1rem' }}>
                                {[
                                    { label: 'Nombre', name: 'nombre' },
                                    { label: 'Apellido', name: 'apellido' },
                                    { label: 'Email', name: 'email', type: 'email' },
                                ].map(({ label, name, type = 'text' }) => (
                                    <div key={name} style={s.field}>
                                        <label style={s.label}>{label} *</label>
                                        <input type={type} value={form[name]} onChange={e => set(name, e.target.value)} style={{ ...s.input, borderColor: errors?.[name] ? '#ef4444' : '#d1d5db' }} required />
                                        {errors?.[name] && <p style={s.err}>{errors[name]}</p>}
                                    </div>
                                ))}

                                <div style={s.field}>
                                    <label style={s.label}>Rol *</label>
                                    <select value={form.role_id} onChange={e => set('role_id', e.target.value)} style={s.input} required>
                                        <option value="">Seleccionar...</option>
                                        {roles?.map(r => <option key={r.id} value={r.id}>{r.nombre}</option>)}
                                    </select>
                                    {errors?.role_id && <p style={s.err}>{errors.role_id}</p>}
                                </div>

                                <div style={s.field}>
                                    <label style={s.label}>{esDocente ? 'Titulo' : 'Cargo'} *</label>
                                    <input type="text" value={esDocente ? form.titulo : form.cargo}
                                        onChange={e => set(esDocente ? 'titulo' : 'cargo', e.target.value)}
                                        style={s.input} required />
                                </div>

                                {esDocente ? (
                                    <div style={s.field}>
                                        <label style={s.label}>CUPOF</label>
                                        <input type="text" value={form.cupof} onChange={e => set('cupof', e.target.value)} style={{ ...s.input, borderColor: errors?.cupof ? '#ef4444' : '#d1d5db' }} />
                                        {errors?.cupof && <p style={s.err}>{errors.cupof}</p>}
                                    </div>
                                ) : (
                                    <div style={s.field}>
                                        <label style={s.label}>Funcion *</label>
                                        <select value={form.funcion} onChange={e => set('funcion', e.target.value)} style={{ ...s.input, borderColor: errors?.funcion ? '#ef4444' : '#d1d5db' }} required>
                                            <option value="">Seleccionar...</option>
                                            <option value="administrativo">Administrativo</option>
                                            <option value="servicios_generales">Servicios Generales</option>
                                            <option value="otros">Otros</option>
                                        </select>
                                        {errors?.funcion && <p style={s.err}>{errors.funcion}</p>}
                                    </div>
                                )}

                                <div style={s.field}>
                                    <label style={s.label}>Situacion de revista *</label>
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
                                    {errors?.condicion_laboral && <p style={s.err}>{errors.condicion_laboral}</p>}
                                </div>

                                <div style={s.field}>
                                    <label style={s.label}>Estado *</label>
                                    <select value={form.situacion_revista} onChange={e => set('situacion_revista', e.target.value)} style={s.input}>
                                        <option value="activo">Activo</option>
                                        <option value="licencia">Licencia</option>
                                        <option value="jubilado">Jubilado</option>
                                    </select>
                                </div>

                                <div style={s.field}>
                                    <label style={s.label}>Fecha de baja</label>
                                    <input type="date" value={form.fecha_baja} onChange={e => set('fecha_baja', e.target.value)} style={s.input} />
                                </div>

                                <div style={s.field}>
                                    <label style={s.label}>Domicilio</label>
                                    <input type="text" value={form.domicilio} onChange={e => set('domicilio', e.target.value)} style={s.input} />
                                </div>

                                <div style={s.field}>
                                    <label style={s.label}>Telefono</label>
                                    <input type="text" value={form.telefono} onChange={e => set('telefono', e.target.value)} style={s.input} />
                                </div>

                                <div style={s.field}>
                                    <label style={s.label}>Email personal</label>
                                    <input type="email" value={form.email_personal} onChange={e => set('email_personal', e.target.value)} style={s.input} />
                                </div>
                            </div>

                            <div style={s.field}>
                                <label style={s.label}>Datos medicos</label>
                                <textarea value={form.datos_medicos} onChange={e => set('datos_medicos', e.target.value)} rows={2} placeholder="Alergias, condiciones a tener en cuenta..." style={{ ...s.input, resize: 'vertical' }} />
                            </div>

                            <div style={s.field}>
                                <label style={s.label}>Observaciones</label>
                                <textarea value={form.observaciones} onChange={e => set('observaciones', e.target.value)} rows={3} placeholder="Notas adicionales sobre este agente..." style={{ ...s.input, resize: 'vertical' }} />
                            </div>

                            <div style={{ display: 'flex', gap: '0.75rem', marginTop: '1.5rem' }}>
                                <button type="submit" disabled={loading} style={{ backgroundColor: loading ? '#6ee7b7' : '#16a34a', color: 'white', padding: '0.625rem 1.5rem', borderRadius: '0.5rem', border: 'none', cursor: loading ? 'not-allowed' : 'pointer', fontWeight: '600' }}>
                                    {loading ? 'Guardando...' : 'Guardar Cambios'}
                                </button>
                                <Link href={`/personal/${personal.id}`} style={{ backgroundColor: '#f3f4f6', color: '#374151', padding: '0.625rem 1.5rem', borderRadius: '0.5rem', textDecoration: 'none', fontWeight: '600' }}>Cancelar</Link>
                            </div>
                        </form>
                    </div>

                    <DocumentacionPanel personal={personal} />
                </div>
            </div>
        </Layout>
    );
}

function DocumentacionPanel({ personal }) {
    const [tipo, setTipo] = useState('dni');
    const [archivo, setArchivo] = useState(null);
    const [subiendo, setSubiendo] = useState(false);
    const [errorArchivo, setErrorArchivo] = useState('');
    const [docAbierto, setDocAbierto] = useState(null);
    const inputArchivoRef = useRef(null);

    const tipoDocumentoLabel = {
        dni: 'DNI', titulo: 'Título', cupof: 'CUPOF', cv: 'CV',
        certificado_medico: 'Certificado médico', otro: 'Otro',
    };

    const s = {
        label: { display: 'block', fontSize: '0.8125rem', fontWeight: '600', color: '#374151', marginBottom: '0.375rem' },
        input: { width: '100%', padding: '0.5rem 0.75rem', border: '1.5px solid #d1d5db', borderRadius: '0.5rem', boxSizing: 'border-box', fontSize: '0.875rem' },
    };

    const subirDocumento = (e) => {
        e.preventDefault();
        if (!archivo) {
            setErrorArchivo('Elegí un archivo primero.');
            return;
        }
        setErrorArchivo('');
        setSubiendo(true);
        router.post(`/personal/${personal.id}/documentos`, { tipo, archivo }, {
            forceFormData: true,
            preserveScroll: true,
            onSuccess: () => {
                setArchivo(null);
                if (inputArchivoRef.current) inputArchivoRef.current.value = '';
            },
            onError: (errs) => setErrorArchivo(errs.archivo || 'No se pudo subir el archivo.'),
            onFinish: () => setSubiendo(false),
        });
    };

    const eliminarDocumento = (doc) => {
        if (!confirm(`Eliminar el documento "${doc.nombre_original}"?`)) return;
        router.delete(`/personal/documentos/${doc.id}`, { preserveScroll: true });
    };

    return (
        <div style={{ backgroundColor: 'white', borderRadius: '0.75rem', padding: '1.5rem', boxShadow: '0 1px 4px rgba(0,0,0,0.08)', position: 'sticky', top: '1rem' }}>
            <h3 style={{ margin: '0 0 1rem', fontSize: '1rem', fontWeight: '700', color: '#111827' }}>Documentación</h3>

            <form onSubmit={subirDocumento} style={{ marginBottom: '1.25rem', paddingBottom: '1.25rem', borderBottom: '1px solid #f3f4f6' }}>
                <div style={{ marginBottom: '0.75rem' }}>
                    <label style={s.label}>Tipo de documento</label>
                    <select value={tipo} onChange={e => setTipo(e.target.value)} style={s.input}>
                        <option value="dni">DNI</option>
                        <option value="titulo">Título</option>
                        <option value="cupof">CUPOF</option>
                        <option value="cv">CV</option>
                        <option value="certificado_medico">Certificado médico</option>
                        <option value="otro">Otro</option>
                    </select>
                </div>
                <div style={{ marginBottom: '0.75rem' }}>
                    <label style={s.label}>Archivo (PDF, JPG, PNG, WEBP — máx. 10MB)</label>
                    <input ref={inputArchivoRef} type="file" accept=".pdf,.jpg,.jpeg,.png,.webp" onChange={e => setArchivo(e.target.files[0] || null)} style={s.input} />
                    {errorArchivo && <p style={{ color: '#dc2626', fontSize: '0.75rem', marginTop: '0.2rem' }}>{errorArchivo}</p>}
                </div>
                <button type="submit" disabled={subiendo} style={{ width: '100%', backgroundColor: subiendo ? '#93c5fd' : '#2563eb', color: 'white', padding: '0.5rem', borderRadius: '0.5rem', border: 'none', cursor: subiendo ? 'not-allowed' : 'pointer', fontWeight: '600', fontSize: '0.875rem' }}>
                    {subiendo ? 'Subiendo...' : '+ Agregar documentación'}
                </button>
            </form>

            {personal.documentos?.length > 0 ? (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                    {personal.documentos.map(doc => (
                        <div key={doc.id} style={{ border: '1px solid #e5e7eb', borderRadius: '0.5rem', overflow: 'hidden' }}>
                            <div style={{ padding: '0.5rem 0.75rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', backgroundColor: '#f9fafb', gap: '0.5rem' }}>
                                <div style={{ minWidth: 0 }}>
                                    <span style={{ backgroundColor: '#e0e7ff', color: '#3730a3', padding: '0.1rem 0.5rem', borderRadius: '9999px', fontSize: '0.7rem', fontWeight: '600' }}>
                                        {tipoDocumentoLabel[doc.tipo] || 'Otro'}
                                    </span>
                                    <p style={{ margin: '0.25rem 0 0', fontSize: '0.8125rem', color: '#111827', fontWeight: '500', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }} title={doc.nombre_original}>
                                        {doc.nombre_original}
                                    </p>
                                </div>
                                <div style={{ display: 'flex', gap: '0.25rem', flexShrink: 0 }}>
                                    <button onClick={() => setDocAbierto(docAbierto === doc.id ? null : doc.id)} style={{ backgroundColor: '#e0e7ff', color: '#3730a3', border: 'none', borderRadius: '0.25rem', padding: '0.25rem 0.5rem', cursor: 'pointer', fontSize: '0.7rem', fontWeight: '600' }}>
                                        {docAbierto === doc.id ? 'Ocultar' : 'Ver'}
                                    </button>
                                    <button onClick={() => eliminarDocumento(doc)} style={{ backgroundColor: '#fee2e2', color: '#dc2626', border: 'none', borderRadius: '0.25rem', padding: '0.25rem 0.5rem', cursor: 'pointer', fontSize: '0.7rem', fontWeight: '600' }}>
                                        Eliminar
                                    </button>
                                </div>
                            </div>
                            {docAbierto === doc.id && (
                                <div style={{ padding: '0.75rem', borderTop: '1px solid #e5e7eb' }}>
                                    {doc.mime_type?.startsWith('image/') ? (
                                        <img src={`/personal/documentos/${doc.id}/ver`} alt={doc.nombre_original} style={{ maxWidth: '100%', display: 'block', margin: '0 auto', borderRadius: '0.375rem' }} />
                                    ) : doc.mime_type === 'application/pdf' ? (
                                        <iframe src={`/personal/documentos/${doc.id}/ver`} title={doc.nombre_original} style={{ width: '100%', height: '400px', border: 'none', borderRadius: '0.375rem' }} />
                                    ) : (
                                        <a href={`/personal/documentos/${doc.id}/ver`} target="_blank" rel="noopener noreferrer" style={{ color: '#2563eb', fontSize: '0.8125rem' }}>Abrir en otra pestaña</a>
                                    )}
                                </div>
                            )}
                        </div>
                    ))}
                </div>
            ) : (
                <p style={{ color: '#9ca3af', fontSize: '0.8125rem', margin: 0 }}>Todavía no hay documentos cargados.</p>
            )}
        </div>
    );
}
