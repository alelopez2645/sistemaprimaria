import { useEffect, useRef, useState } from 'react';
import { Link, router, usePage } from '@inertiajs/react';
import Layout from '../../Components/Layout';
import BajaModal from '../../Components/BajaModal';

export default function Index() {
    const { personal, filtroTipo, filtroQ, sort, direction, perPage, auth } = usePage().props;
    const esDirector = auth?.user?.role?.nombre === 'DIRECTOR';
    const tipo = filtroTipo || 'todos';
    const sortActual = sort || 'apellido';
    const direccionActual = direction || 'asc';
    const perPageActual = perPage || '15';

    const [busqueda, setBusqueda] = useState(filtroQ || '');
    const [sugerencias, setSugerencias] = useState([]);
    const [mostrarSugerencias, setMostrarSugerencias] = useState(false);
    const [buscando, setBuscando] = useState(false);
    const cajaBusquedaRef = useRef(null);
    const debounceTablaRef = useRef(null);
    const debounceSugerenciasRef = useRef(null);

    // Cierra el dropdown de sugerencias al hacer click afuera
    useEffect(() => {
        const alClickearAfuera = (e) => {
            if (cajaBusquedaRef.current && !cajaBusquedaRef.current.contains(e.target)) {
                setMostrarSugerencias(false);
            }
        };
        document.addEventListener('mousedown', alClickearAfuera);
        return () => document.removeEventListener('mousedown', alClickearAfuera);
    }, []);

    const aplicarBusqueda = (valor, extra = {}) => {
        router.get('/personal', { tipo, q: valor, sort: sortActual, direction: direccionActual, per_page: perPageActual, ...extra }, {
            preserveState: true,
            preserveScroll: true,
            replace: true,
        });
    };

    const handleChangeBusqueda = (valor) => {
        setBusqueda(valor);

        // Live-filtra la tabla (debounce) mientras se escribe
        clearTimeout(debounceTablaRef.current);
        debounceTablaRef.current = setTimeout(() => aplicarBusqueda(valor), 400);

        // Trae sugerencias predictivas (debounce mas corto)
        clearTimeout(debounceSugerenciasRef.current);
        if (valor.trim().length < 2) {
            setSugerencias([]);
            setMostrarSugerencias(false);
            return;
        }
        debounceSugerenciasRef.current = setTimeout(async () => {
            setBuscando(true);
            try {
                const res = await fetch(`/personal/buscar?q=${encodeURIComponent(valor.trim())}`, {
                    headers: { 'Accept': 'application/json' },
                });
                const data = await res.json();
                setSugerencias(data);
                setMostrarSugerencias(true);
            } catch (e) {
                setSugerencias([]);
            } finally {
                setBuscando(false);
            }
        }, 200);
    };

    const seleccionarSugerencia = (s) => {
        setBusqueda(`${s.apellido}, ${s.nombre}`);
        setMostrarSugerencias(false);
        clearTimeout(debounceTablaRef.current);
        aplicarBusqueda(s.dni);
    };

    const limpiarBusqueda = () => {
        setBusqueda('');
        setSugerencias([]);
        setMostrarSugerencias(false);
        aplicarBusqueda('');
    };

    const [bajaObjetivo, setBajaObjetivo] = useState(null);

    const cambiarFiltro = (nuevoTipo) => {
        router.get('/personal', { tipo: nuevoTipo, q: busqueda, sort: sortActual, direction: direccionActual, per_page: perPageActual }, { preserveState: true, preserveScroll: true });
    };

    const ordenarPor = (columna) => {
        const nuevaDireccion = (sortActual === columna && direccionActual === 'asc') ? 'desc' : 'asc';
        router.get('/personal', { tipo, q: busqueda, sort: columna, direction: nuevaDireccion, per_page: perPageActual }, { preserveState: true, preserveScroll: true });
    };

    const cambiarPerPage = (nuevoPerPage) => {
        router.get('/personal', { tipo, q: busqueda, sort: sortActual, direction: direccionActual, per_page: nuevoPerPage }, { preserveState: true, preserveScroll: true });
    };

    const irAUrl = (url) => {
        if (!url) return;
        router.get(url, {}, { preserveState: true, preserveScroll: true });
    };

    const th = { padding: '0.625rem 0.75rem', textAlign: 'left', fontSize: '0.75rem', fontWeight: '700', color: '#6b7280', textTransform: 'uppercase', letterSpacing: '0.05em', backgroundColor: '#f9fafb', borderBottom: '1px solid #e5e7eb', whiteSpace: 'nowrap' };
    const td = { padding: '0.75rem', fontSize: '0.875rem', borderBottom: '1px solid #f3f4f6', whiteSpace: 'nowrap' };

    const ThOrdenable = ({ columna, children }) => {
        const activo = sortActual === columna;
        return (
            <th
                style={{ ...th, cursor: 'pointer', userSelect: 'none' }}
                onClick={() => ordenarPor(columna)}
                title="Ordenar"
            >
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.25rem', color: activo ? '#2563eb' : undefined }}>
                    {children}
                    <span style={{ fontSize: '0.7rem', opacity: activo ? 1 : 0.3 }}>
                        {activo && direccionActual === 'desc' ? '▼' : '▲'}
                    </span>
                </span>
            </th>
        );
    };

    const filtros = [
        { value: 'todos', label: 'Todos' },
        { value: 'docente', label: 'Solo Docentes' },
        { value: 'no_docente', label: 'Solo No Docentes' },
    ];

    const condicionLaboralLabel = {
        titular: 'Titular',
        reemplazante: 'Reemplazante',
        provisional: 'Provisional',
        contratado: 'Contratado',
        otros: 'Otros',
    };

    const funcionLabel = {
        administrativo: 'Administrativo',
        servicios_generales: 'Servicios Generales',
        otros: 'Otros',
    };

    const motivoBajaLabel = {
        licencia: 'Licencia',
        renuncia: 'Renuncia',
        jubilacion: 'Jubilación',
        otros: 'Baja',
    };

    const gradoAsignado = (p) => {
        const seccion = p.secciones_titular?.[0];
        return seccion ? `${seccion.grado}° "${seccion.division}"` : '-';
    };

    const fmtFecha = (f) => f ? new Date(f).toLocaleDateString('es-AR') : '-';

    const estadoVisual = (p) => {
        if (p.esta_activo) {
            return { label: 'Activo', bg: '#dcfce7', color: '#166534' };
        }
        if (p.situacion_revista === 'licencia') {
            return { label: 'Licencia', bg: '#fef3c7', color: '#92400e' };
        }
        return { label: motivoBajaLabel[p.motivo_baja] || 'Baja', bg: '#fee2e2', color: '#991b1b' };
    };

    const truncar = (texto, n = 30) => {
        if (!texto) return '-';
        return texto.length > n ? texto.slice(0, n) + '…' : texto;
    };

    // Laravel devuelve las etiquetas Anterior/Siguiente como claves de traduccion
    // (pagination.previous / pagination.next) cuando no hay archivo de idioma
    // en español cargado. Las traducimos aca para no depender de esa config.
    const traducirEtiquetaPaginacion = (label) => {
        if (label.includes('pagination.previous') || label === '&laquo; Previous') return '« Anterior';
        if (label.includes('pagination.next') || label === 'Next &raquo;') return 'Siguiente »';
        return label;
    };

    return (
        <Layout titulo="Personal">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem', flexWrap: 'wrap', gap: '0.75rem' }}>
                <h2 style={{ margin: 0, fontSize: '1.25rem', fontWeight: '700', color: '#1f2937' }}>Personal de la Institucion</h2>
                <Link href="/personal/create" style={{ backgroundColor: '#2563eb', color: 'white', padding: '0.5rem 1.25rem', borderRadius: '0.5rem', textDecoration: 'none', fontWeight: '600', fontSize: '0.875rem' }}>
                    + Agregar Personal
                </Link>
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem', flexWrap: 'wrap', gap: '0.75rem' }}>
                <div style={{ display: 'flex', gap: '0.5rem', backgroundColor: '#f3f4f6', padding: '0.25rem', borderRadius: '0.625rem' }}>
                    {filtros.map(f => (
                        <button
                            key={f.value}
                            onClick={() => cambiarFiltro(f.value)}
                            style={{
                                border: 'none',
                                cursor: 'pointer',
                                padding: '0.4rem 0.9rem',
                                borderRadius: '0.5rem',
                                fontSize: '0.8125rem',
                                fontWeight: '600',
                                backgroundColor: tipo === f.value ? '#2563eb' : 'transparent',
                                color: tipo === f.value ? 'white' : '#4b5563',
                            }}
                        >
                            {f.label}
                        </button>
                    ))}
                </div>

                <div style={{ display: 'flex', gap: '0.5rem' }}>
                    <a href={`/personal/exportar/excel?tipo=${tipo}&q=${encodeURIComponent(busqueda)}`}
                       style={{ backgroundColor: '#16a34a', color: 'white', padding: '0.5rem 1rem', borderRadius: '0.5rem', textDecoration: 'none', fontWeight: '600', fontSize: '0.8125rem', display: 'inline-flex', alignItems: 'center', gap: '0.375rem' }}>
                        ⬇ Excel
                    </a>
                    <a href={`/personal/exportar/pdf?tipo=${tipo}&q=${encodeURIComponent(busqueda)}`}
                       style={{ backgroundColor: '#dc2626', color: 'white', padding: '0.5rem 1rem', borderRadius: '0.5rem', textDecoration: 'none', fontWeight: '600', fontSize: '0.8125rem', display: 'inline-flex', alignItems: 'center', gap: '0.375rem' }}>
                        ⬇ PDF
                    </a>
                </div>
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem', flexWrap: 'wrap', gap: '0.75rem' }}>
                <div ref={cajaBusquedaRef} style={{ position: 'relative', maxWidth: '380px', width: '100%' }}>
                <input
                    type="text"
                    value={busqueda}
                    onChange={e => handleChangeBusqueda(e.target.value)}
                    onFocus={() => { if (sugerencias.length > 0) setMostrarSugerencias(true); }}
                    placeholder="Buscar por nombre, apellido o DNI..."
                    style={{ width: '100%', padding: '0.5rem 2.25rem 0.5rem 0.75rem', border: '1.5px solid #d1d5db', borderRadius: '0.5rem', boxSizing: 'border-box', fontSize: '0.875rem' }}
                />
                {busqueda ? (
                    <button onClick={limpiarBusqueda} title="Limpiar" style={{ position: 'absolute', right: '0.5rem', top: '50%', transform: 'translateY(-50%)', border: 'none', background: 'none', cursor: 'pointer', color: '#9ca3af', fontSize: '1rem', lineHeight: 1 }}>✕</button>
                ) : (
                    <span style={{ position: 'absolute', right: '0.75rem', top: '50%', transform: 'translateY(-50%)', color: '#9ca3af', fontSize: '0.875rem' }}>🔍</span>
                )}

                {mostrarSugerencias && sugerencias.length > 0 && (
                    <div style={{ position: 'absolute', top: 'calc(100% + 0.25rem)', left: 0, right: 0, backgroundColor: 'white', border: '1px solid #e5e7eb', borderRadius: '0.5rem', boxShadow: '0 4px 12px rgba(0,0,0,0.1)', zIndex: 20, overflow: 'hidden' }}>
                        {sugerencias.map(s => (
                            <div
                                key={s.id}
                                onClick={() => seleccionarSugerencia(s)}
                                style={{ padding: '0.5rem 0.75rem', cursor: 'pointer', display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid #f3f4f6', fontSize: '0.8125rem' }}
                                onMouseEnter={e => e.currentTarget.style.backgroundColor = '#f9fafb'}
                                onMouseLeave={e => e.currentTarget.style.backgroundColor = 'white'}
                            >
                                <span style={{ fontWeight: '500', color: '#111827' }}>{s.apellido}, {s.nombre}</span>
                                <span style={{ color: '#9ca3af' }}>DNI {s.dni} · {s.legajo}</span>
                            </div>
                        ))}
                    </div>
                )}
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.8125rem', color: '#4b5563', flexShrink: 0 }}>
                    <label htmlFor="per-page">Mostrar:</label>
                    <select
                        id="per-page"
                        value={perPageActual}
                        onChange={e => cambiarPerPage(e.target.value)}
                        style={{ padding: '0.4rem 0.6rem', border: '1.5px solid #d1d5db', borderRadius: '0.5rem', fontSize: '0.8125rem', backgroundColor: 'white' }}
                    >
                        <option value="15">15</option>
                        <option value="50">50</option>
                        <option value="100">100</option>
                        <option value="todos">Todos</option>
                    </select>
                </div>
            </div>

            <div style={{ backgroundColor: 'white', borderRadius: '0.75rem', boxShadow: '0 1px 4px rgba(0,0,0,0.08)', overflow: 'hidden' }}>
                <div style={{ overflowX: 'auto' }}>
                    <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                        <thead>
                            <tr>
                                <ThOrdenable columna="legajo">Legajo</ThOrdenable>
                                <ThOrdenable columna="apellido">Nombre</ThOrdenable>
                                <ThOrdenable columna="dni">DNI</ThOrdenable>
                                <ThOrdenable columna="tipo">Tipo</ThOrdenable>
                                <ThOrdenable columna="cupof">CUPOF</ThOrdenable>
                                <ThOrdenable columna="cargo">Cargo</ThOrdenable>
                                <ThOrdenable columna="funcion">Funcion</ThOrdenable>
                                <ThOrdenable columna="condicion_laboral">Sit. de revista</ThOrdenable>
                                <th style={th}>Grado asignado</th>
                                <ThOrdenable columna="situacion_revista">Estado</ThOrdenable>
                                <ThOrdenable columna="fecha_ingreso">Fecha alta</ThOrdenable>
                                <ThOrdenable columna="fecha_baja">Fecha baja</ThOrdenable>
                                <th style={th}>Observaciones</th>
                                <th style={{ ...th, textAlign: 'center', cursor: 'default' }}>Acciones</th>
                            </tr>
                        </thead>
                        <tbody>
                            {personal.data.map(p => {
                                const est = estadoVisual(p);
                                return (
                                <tr key={p.id}
                                    style={{ opacity: p.esta_activo ? 1 : 0.6, backgroundColor: p.esta_activo ? 'transparent' : '#fafafa' }}
                                    onMouseEnter={e => e.currentTarget.style.backgroundColor = '#f9fafb'}
                                    onMouseLeave={e => e.currentTarget.style.backgroundColor = p.esta_activo ? 'transparent' : '#fafafa'}>
                                    <td style={td}><code style={{ fontSize: '0.75rem', backgroundColor: '#f3f4f6', padding: '0.125rem 0.375rem', borderRadius: '0.25rem' }}>{p.legajo}</code></td>
                                    <td style={{ ...td, fontWeight: '500', color: '#111827' }}>{p.apellido}, {p.nombre}</td>
                                    <td style={{ ...td, color: '#6b7280' }}>{p.dni}</td>
                                    <td style={td}>
                                        <span style={{ backgroundColor: p.tipo === 'docente' ? '#dbeafe' : '#fef3c7', color: p.tipo === 'docente' ? '#1e40af' : '#92400e', padding: '0.2rem 0.625rem', borderRadius: '9999px', fontSize: '0.75rem', fontWeight: '600' }}>
                                            {p.tipo === 'docente' ? 'Docente' : 'No Docente'}
                                        </span>
                                    </td>
                                    <td style={{ ...td, color: '#6b7280' }}>{p.tipo === 'docente' ? (p.cupof || '-') : '-'}</td>
                                    <td style={{ ...td, color: '#6b7280' }}>{(p.tipo === 'docente' ? p.titulo : p.cargo) || '-'}</td>
                                    <td style={{ ...td, color: '#6b7280' }}>{p.tipo === 'no_docente' ? (funcionLabel[p.funcion] || '-') : '-'}</td>
                                    <td style={{ ...td, color: '#6b7280' }}>{condicionLaboralLabel[p.condicion_laboral] || '-'}</td>
                                    <td style={{ ...td, color: '#6b7280' }}>{gradoAsignado(p)}</td>
                                    <td style={td}>
                                        <span style={{ backgroundColor: est.bg, color: est.color, padding: '0.2rem 0.625rem', borderRadius: '9999px', fontSize: '0.75rem', fontWeight: '600' }}>
                                            {est.label}
                                        </span>
                                    </td>
                                    <td style={{ ...td, color: '#6b7280' }}>{fmtFecha(p.fecha_ingreso)}</td>
                                    <td style={{ ...td, color: '#6b7280' }}>{fmtFecha(p.fecha_baja)}</td>
                                    <td style={{ ...td, color: '#6b7280', whiteSpace: 'normal', maxWidth: '180px' }} title={p.observaciones || ''}>{truncar(p.observaciones)}</td>
                                    <td style={{ ...td, textAlign: 'center' }}>
                                        <div style={{ display: 'flex', gap: '0.375rem', justifyContent: 'center' }}>
                                            <Link href={`/personal/${p.id}`} style={{ backgroundColor: '#e0e7ff', color: '#3730a3', padding: '0.25rem 0.625rem', borderRadius: '0.25rem', textDecoration: 'none', fontSize: '0.75rem', fontWeight: '500' }}>Ver</Link>
                                            <Link href={`/personal/${p.id}/edit`} style={{ backgroundColor: '#dcfce7', color: '#166534', padding: '0.25rem 0.625rem', borderRadius: '0.25rem', textDecoration: 'none', fontSize: '0.75rem', fontWeight: '500' }}>Editar</Link>
                                            {p.esta_activo && esDirector && (
                                                <button onClick={() => setBajaObjetivo(p)} style={{ backgroundColor: '#fee2e2', color: '#dc2626', padding: '0.25rem 0.625rem', borderRadius: '0.25rem', border: 'none', cursor: 'pointer', fontSize: '0.75rem', fontWeight: '500' }}>Baja</button>
                                            )}
                                        </div>
                                    </td>
                                </tr>
                                );
                            })}
                        </tbody>
                    </table>
                </div>
                {personal.data.length === 0 && (
                    <div style={{ padding: '3rem', textAlign: 'center', color: '#9ca3af' }}>
                        <p style={{ fontSize: '2rem', margin: '0 0 0.5rem' }}>👤</p>
                        <p style={{ margin: 0 }}>
                            {busqueda ? 'No se encontraron resultados para tu busqueda.' : (
                                <>No hay personal registrado. <Link href="/personal/create" style={{ color: '#2563eb' }}>Crear uno</Link></>
                            )}
                        </p>
                    </div>
                )}
                <div style={{ padding: '0.875rem 1rem', borderTop: '1px solid #e5e7eb', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.5rem' }}>
                    <span style={{ color: '#9ca3af', fontSize: '0.75rem' }}>
                        {personal.total > 0 ? `${personal.from}-${personal.to} de ${personal.total} registros` : '0 registros'}
                    </span>
                    {personal.last_page > 1 && (
                        <div style={{ display: 'flex', gap: '0.25rem', flexWrap: 'wrap' }}>
                            {personal.links.map((link, i) => (
                                <button
                                    key={i}
                                    disabled={!link.url}
                                    onClick={() => irAUrl(link.url)}
                                    dangerouslySetInnerHTML={{ __html: traducirEtiquetaPaginacion(link.label) }}
                                    style={{
                                        border: '1px solid #e5e7eb',
                                        borderRadius: '0.375rem',
                                        padding: '0.3rem 0.65rem',
                                        fontSize: '0.75rem',
                                        cursor: link.url ? 'pointer' : 'default',
                                        backgroundColor: link.active ? '#2563eb' : 'white',
                                        color: link.active ? 'white' : (link.url ? '#374151' : '#d1d5db'),
                                        fontWeight: link.active ? '600' : '400',
                                    }}
                                />
                            ))}
                        </div>
                    )}
                </div>
            </div>

            {bajaObjetivo && (
                <BajaModal personal={bajaObjetivo} onClose={() => setBajaObjetivo(null)} />
            )}
        </Layout>
    );
}
