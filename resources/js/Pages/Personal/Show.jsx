import { useState } from 'react';
import { Link, usePage } from '@inertiajs/react';
import Layout from '../../Components/Layout';
import BajaModal from '../../Components/BajaModal';

export default function Show() {
    const { personal, auth } = usePage().props;
    const esDirector = auth?.user?.role?.nombre === 'DIRECTOR';
    const [docAbierto, setDocAbierto] = useState(null);
    const [mostrarModalBaja, setMostrarModalBaja] = useState(false);

    const motivoBajaLabel = {
        licencia: 'Licencia', renuncia: 'Renuncia', jubilacion: 'Jubilación', otros: 'Baja',
    };
    const estados = personal.esta_activo
        ? { bg: '#dcfce7', color: '#166534', label: 'Activo' }
        : personal.situacion_revista === 'licencia'
            ? { bg: '#fef3c7', color: '#92400e', label: 'Licencia' }
            : { bg: '#fee2e2', color: '#991b1b', label: motivoBajaLabel[personal.motivo_baja] || 'Baja' };
    const est = estados;
    const esDocente = personal.tipo === 'docente';

    const condicionLaboralLabel = {
        titular: 'Titular', reemplazante: 'Reemplazante', provisional: 'Provisional',
        contratado: 'Contratado', otros: 'Otros',
    };
    const funcionLabel = {
        administrativo: 'Administrativo', servicios_generales: 'Servicios Generales', otros: 'Otros',
    };
    const tipoDocumentoLabel = {
        dni: 'DNI', titulo: 'Título', cupof: 'CUPOF', cv: 'CV',
        certificado_medico: 'Certificado médico', otro: 'Otro',
    };

    const seccion = personal.secciones_titular?.[0];
    const gradoAsignado = seccion ? `${seccion.grado}° "${seccion.division}"` : null;

    const fmtFecha = (f) => f ? new Date(f).toLocaleDateString('es-AR') : null;

    const card = { backgroundColor: 'white', borderRadius: '0.75rem', padding: '1.5rem 2rem', boxShadow: '0 1px 4px rgba(0,0,0,0.08)', marginBottom: '1.25rem' };
    const cardTitle = { margin: '0 0 1rem', fontWeight: '700', color: '#374151', fontSize: '0.875rem', borderBottom: '1px solid #f3f4f6', paddingBottom: '0.75rem' };

    const Dato = ({ label, value, full }) => (
        <div style={{ gridColumn: full ? '1 / -1' : undefined }}>
            <p style={{ margin: '0 0 0.25rem', fontSize: '0.7rem', fontWeight: '700', color: '#9ca3af', textTransform: 'uppercase', letterSpacing: '0.05em' }}>{label}</p>
            <p style={{ margin: 0, color: '#111827', fontWeight: '500', whiteSpace: 'pre-wrap' }}>{value || '—'}</p>
        </div>
    );

    return (
        <Layout titulo="Detalle Personal" volver="/personal">
            <div style={{ width: '100%' }}>

                {/* Header de la ficha */}
                <div style={{ ...card, display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '1rem' }}>
                    <div>
                        <h2 style={{ margin: '0 0 0.375rem', fontSize: '1.5rem', fontWeight: '700', color: '#111827' }}>{personal.apellido}, {personal.nombre}</h2>
                        <p style={{ margin: 0, fontSize: '0.875rem', color: '#6b7280' }}>
                            Legajo: <code style={{ backgroundColor: '#f3f4f6', padding: '0.125rem 0.5rem', borderRadius: '0.25rem' }}>{personal.legajo}</code>
                            &nbsp;·&nbsp; DNI: {personal.dni}
                        </p>
                    </div>
                    <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center', flexWrap: 'wrap' }}>
                        <span style={{ backgroundColor: est.bg, color: est.color, padding: '0.25rem 0.875rem', borderRadius: '9999px', fontWeight: '700', fontSize: '0.8rem' }}>{est.label}</span>
                        <Link href={`/personal/${personal.id}/edit`} style={{ backgroundColor: '#dcfce7', color: '#166534', padding: '0.375rem 0.875rem', borderRadius: '0.375rem', textDecoration: 'none', fontWeight: '600', fontSize: '0.8125rem' }}>Editar</Link>
                        {personal.esta_activo && esDirector && (
                            <button onClick={() => setMostrarModalBaja(true)} style={{ backgroundColor: '#fee2e2', color: '#dc2626', padding: '0.375rem 0.875rem', borderRadius: '0.375rem', border: 'none', cursor: 'pointer', fontWeight: '600', fontSize: '0.8125rem' }}>Baja</button>
                        )}
                    </div>
                </div>

                {/* Datos de la cuenta */}
                <div style={card}>
                    <p style={cardTitle}>Datos de la cuenta</p>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: '1.25rem' }}>
                        <Dato label="Email" value={personal.usuario?.email} />
                        <Dato label="Rol" value={personal.usuario?.role?.nombre} />
                        <Dato label="Tipo" value={esDocente ? 'Docente' : 'No Docente'} />
                        <Dato label="DNI" value={personal.dni} />
                    </div>
                </div>

                {/* Datos laborales */}
                <div style={card}>
                    <p style={cardTitle}>Datos laborales</p>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: '1.25rem' }}>
                        <Dato label={esDocente ? 'Título' : 'Cargo'} value={esDocente ? personal.titulo : personal.cargo} />
                        {esDocente
                            ? <Dato label="CUPOF" value={personal.cupof} />
                            : <Dato label="Función" value={funcionLabel[personal.funcion]} />
                        }
                        <Dato label="Situación de revista" value={condicionLaboralLabel[personal.condicion_laboral]} />
                        <Dato label="Grado asignado" value={gradoAsignado} />
                        <Dato label="Fecha de alta" value={fmtFecha(personal.fecha_ingreso)} />
                        <Dato label="Fecha de baja" value={fmtFecha(personal.fecha_baja)} />
                        {personal.motivo_baja && <Dato label="Motivo de baja" value={motivoBajaLabel[personal.motivo_baja]} />}
                    </div>
                </div>

                {/* Datos personales */}
                <div style={card}>
                    <p style={cardTitle}>Datos personales</p>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: '1.25rem' }}>
                        <Dato label="Domicilio" value={personal.domicilio} />
                        <Dato label="Teléfono" value={personal.telefono} />
                        <Dato label="Email personal" value={personal.email_personal} />
                        <Dato label="Datos médicos" value={personal.datos_medicos} full />
                        <Dato label="Observaciones" value={personal.observaciones} full />
                    </div>
                </div>

                {/* Documentación */}
                <div style={card}>
                    <p style={cardTitle}>Documentación ({personal.documentos?.length || 0})</p>
                    {personal.documentos?.length > 0 ? (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                            {personal.documentos.map(doc => (
                                <div key={doc.id} style={{ border: '1px solid #e5e7eb', borderRadius: '0.5rem', overflow: 'hidden' }}>
                                    <div
                                        onClick={() => setDocAbierto(docAbierto === doc.id ? null : doc.id)}
                                        style={{ padding: '0.75rem 1rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', cursor: 'pointer', backgroundColor: '#f9fafb' }}
                                    >
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                                            <span style={{ backgroundColor: '#e0e7ff', color: '#3730a3', padding: '0.125rem 0.625rem', borderRadius: '9999px', fontSize: '0.75rem', fontWeight: '600' }}>
                                                {tipoDocumentoLabel[doc.tipo] || 'Otro'}
                                            </span>
                                            <span style={{ fontSize: '0.875rem', color: '#111827', fontWeight: '500' }}>{doc.nombre_original}</span>
                                        </div>
                                        <span style={{ fontSize: '0.75rem', color: '#9ca3af' }}>
                                            {docAbierto === doc.id ? '▲ Ocultar' : '▼ Ver'}
                                        </span>
                                    </div>
                                    {docAbierto === doc.id && (
                                        <div style={{ padding: '1rem', borderTop: '1px solid #e5e7eb' }}>
                                            {doc.mime_type?.startsWith('image/') ? (
                                                <img src={`/personal/documentos/${doc.id}/ver`} alt={doc.nombre_original} style={{ maxWidth: '100%', maxHeight: '600px', display: 'block', margin: '0 auto', borderRadius: '0.375rem' }} />
                                            ) : doc.mime_type === 'application/pdf' ? (
                                                <iframe src={`/personal/documentos/${doc.id}/ver`} title={doc.nombre_original} style={{ width: '100%', height: '600px', border: 'none', borderRadius: '0.375rem' }} />
                                            ) : (
                                                <p style={{ color: '#6b7280', fontSize: '0.875rem' }}>
                                                    No se puede previsualizar este tipo de archivo.{' '}
                                                    <a href={`/personal/documentos/${doc.id}/ver`} target="_blank" rel="noopener noreferrer" style={{ color: '#2563eb' }}>Abrir en otra pestaña</a>
                                                </p>
                                            )}
                                        </div>
                                    )}
                                </div>
                            ))}
                        </div>
                    ) : <p style={{ color: '#9ca3af', margin: 0 }}>No hay documentación cargada. Podés agregarla desde "Editar".</p>}
                </div>

                {/* Licencias */}
                <div style={card}>
                    <p style={cardTitle}>Licencias</p>
                    {personal.licencias?.length > 0 ? (
                        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                            <thead>
                                <tr>
                                    {['Tipo', 'Desde', 'Hasta', 'Estado'].map(h => (
                                        <th key={h} style={{ padding: '0.5rem 0.75rem', textAlign: 'left', fontSize: '0.75rem', fontWeight: '700', color: '#6b7280', textTransform: 'uppercase', borderBottom: '1px solid #e5e7eb' }}>{h}</th>
                                    ))}
                                </tr>
                            </thead>
                            <tbody>
                                {personal.licencias.map(l => (
                                    <tr key={l.id}>
                                        <td style={{ padding: '0.5rem 0.75rem', fontSize: '0.875rem' }}>{l.tipo}</td>
                                        <td style={{ padding: '0.5rem 0.75rem', fontSize: '0.875rem' }}>{new Date(l.fecha_inicio).toLocaleDateString('es-AR')}</td>
                                        <td style={{ padding: '0.5rem 0.75rem', fontSize: '0.875rem' }}>{new Date(l.fecha_fin).toLocaleDateString('es-AR')}</td>
                                        <td style={{ padding: '0.5rem 0.75rem' }}>
                                            <span style={{ backgroundColor: l.estado === 'aprobada' ? '#dcfce7' : l.estado === 'solicitada' ? '#fef3c7' : '#fee2e2', color: l.estado === 'aprobada' ? '#166534' : l.estado === 'solicitada' ? '#92400e' : '#991b1b', padding: '0.125rem 0.5rem', borderRadius: '0.25rem', fontSize: '0.75rem', fontWeight: '600' }}>{l.estado}</span>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    ) : <p style={{ color: '#9ca3af', margin: 0 }}>Sin licencias registradas.</p>}
                </div>
            </div>

            {mostrarModalBaja && (
                <BajaModal personal={personal} onClose={() => setMostrarModalBaja(false)} />
            )}
        </Layout>
    );
}
