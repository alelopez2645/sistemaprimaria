import { Link, router, usePage } from '@inertiajs/react';
import Layout from '../../Components/Layout';

const ESTADOS = {
    presente:          { bg: '#dcfce7', color: '#166534', label: 'Presente', code: 'P' },
    ausente:           { bg: '#fee2e2', color: '#991b1b', label: 'Ausente', code: 'A' },
    licencia_con_goce: { bg: '#dbeafe', color: '#1e40af', label: 'Licencia c/goce', code: 'LC' },
    licencia_sin_goce: { bg: '#ede9fe', color: '#5b21b6', label: 'Licencia s/goce', code: 'LS' },
    articulo_medico:   { bg: '#fef3c7', color: '#92400e', label: 'Artículo médico', code: 'AM' },
    franco:            { bg: '#e0e7ff', color: '#3730a3', label: 'Franco', code: 'F' },
    paro:              { bg: '#fecaca', color: '#7f1d1d', label: 'Paro', code: 'PA' },
};

const DIAS_SEMANA = ['D', 'L', 'M', 'X', 'J', 'V', 'S'];

export default function Index() {
    const { personal, personalListado, matriz, feriadosDelMes, diasEnMes, mes, personalIdFiltro } = usePage().props;

    const th = { padding: '0.5rem 0.375rem', textAlign: 'center', fontSize: '0.7rem', fontWeight: '700', color: '#6b7280', backgroundColor: '#f9fafb', borderBottom: '1px solid #e5e7eb' };
    const td = { padding: '0.375rem', textAlign: 'center', fontSize: '0.75rem', borderBottom: '1px solid #f3f4f6' };

    const dias = Array.from({ length: diasEnMes }, (_, i) => i + 1);
    const [anio, mesNum] = mes.split('-').map(Number);

    const diaSemana = (dia) => new Date(anio, mesNum - 1, dia).getDay();

    const thNombre = { ...th, textAlign: 'left', padding: '0.625rem 0.875rem', position: 'sticky', left: 0, backgroundColor: '#f9fafb', zIndex: 2 };
    const tdNombre = { ...td, textAlign: 'left', padding: '0.625rem 0.875rem', position: 'sticky', left: 0, fontWeight: '500', color: '#111827' };

    return (
        <Layout titulo="Asistencia">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem', flexWrap: 'wrap', gap: '0.75rem' }}>
                <h2 style={{ margin: 0, fontSize: '1.25rem', fontWeight: '700', color: '#1f2937' }}>Historial de Asistencias</h2>
                <div style={{ display: 'flex', gap: '0.75rem' }}>
                    <a href={`/asistencia/exportar-mes/excel?mes=${mes}${personalIdFiltro ? `&personal_id=${personalIdFiltro}` : ''}`} style={{ backgroundColor: '#16a34a', color: 'white', padding: '0.5rem 1rem', borderRadius: '0.5rem', textDecoration: 'none', fontWeight: '600', fontSize: '0.875rem' }}>⬇ Excel</a>
                    <a href={`/asistencia/exportar-mes/pdf?mes=${mes}${personalIdFiltro ? `&personal_id=${personalIdFiltro}` : ''}`} style={{ backgroundColor: '#dc2626', color: 'white', padding: '0.5rem 1rem', borderRadius: '0.5rem', textDecoration: 'none', fontWeight: '600', fontSize: '0.875rem' }}>⬇ PDF</a>
                    <Link href="/asistencia/dashboard" style={{ backgroundColor: '#e0e7ff', color: '#3730a3', padding: '0.5rem 1rem', borderRadius: '0.5rem', textDecoration: 'none', fontWeight: '600', fontSize: '0.875rem' }}>Dashboard</Link>
                </div>
            </div>

            {/* Filtros */}
            <div style={{ backgroundColor: 'white', borderRadius: '0.75rem', padding: '1rem 1.25rem', boxShadow: '0 1px 4px rgba(0,0,0,0.06)', marginBottom: '1.25rem', display: 'flex', gap: '1rem', flexWrap: 'wrap', alignItems: 'flex-end' }}>
                <div>
                    <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: '600', color: '#6b7280', marginBottom: '0.25rem' }}>Mes</label>
                    <input type="month" value={mes} onChange={e => router.get('/asistencia', { mes: e.target.value, personal_id: personalIdFiltro || undefined })} style={{ padding: '0.375rem 0.625rem', border: '1.5px solid #d1d5db', borderRadius: '0.375rem', fontSize: '0.875rem' }} />
                </div>
                <div>
                    <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: '600', color: '#6b7280', marginBottom: '0.25rem' }}>Personal</label>
                    <select value={personalIdFiltro || ''} onChange={e => router.get('/asistencia', { mes, personal_id: e.target.value || undefined })} style={{ padding: '0.375rem 0.625rem', border: '1.5px solid #d1d5db', borderRadius: '0.375rem', fontSize: '0.875rem', minWidth: '200px' }}>
                        <option value="">Todos</option>
                        {personalListado.map(p => <option key={p.id} value={p.id}>{p.apellido}, {p.nombre}</option>)}
                    </select>
                </div>

                {/* Referencias */}
                <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', marginLeft: 'auto' }}>
                    {Object.values(ESTADOS).map(e => (
                        <span key={e.code} style={{ backgroundColor: e.bg, color: e.color, padding: '0.15rem 0.5rem', borderRadius: '0.25rem', fontSize: '0.7rem', fontWeight: '700' }}>{e.code} = {e.label}</span>
                    ))}
                </div>
            </div>

            <div style={{ backgroundColor: 'white', borderRadius: '0.75rem', boxShadow: '0 1px 4px rgba(0,0,0,0.08)', overflow: 'hidden' }}>
                <div style={{ overflowX: 'auto' }}>
                    <table style={{ borderCollapse: 'collapse' }}>
                        <thead>
                            <tr>
                                <th style={thNombre}>Nombre</th>
                                {dias.map(dia => {
                                    const finde = [0, 6].includes(diaSemana(dia));
                                    const feriado = feriadosDelMes?.[dia];
                                    return (
                                        <th key={dia} style={{ ...th, minWidth: '2.1rem', backgroundColor: feriado ? '#fee2e2' : finde ? '#f3f4f6' : '#f9fafb', color: feriado ? '#991b1b' : finde ? '#9ca3af' : '#6b7280' }}
                                            title={feriado ? `${feriado.tipo === 'asueto' ? 'Asueto' : feriado.tipo === 'otro' ? 'Otro' : 'Evento'}: ${feriado.descripcion}` : undefined}>
                                            <div>{dia}{feriado ? ' •' : ''}</div>
                                            <div style={{ fontSize: '0.6rem', opacity: 0.7 }}>{DIAS_SEMANA[diaSemana(dia)]}</div>
                                        </th>
                                    );
                                })}
                            </tr>
                        </thead>
                        <tbody>
                            {personal.map((p, idx) => (
                                <tr key={p.id} style={{ backgroundColor: idx % 2 === 0 ? 'white' : '#fafafa' }}>
                                    <td style={{ ...tdNombre, backgroundColor: idx % 2 === 0 ? 'white' : '#fafafa' }}>
                                        <Link href={`/asistencia/reporte/${p.id}`} style={{ color: '#111827', textDecoration: 'none' }}>
                                            {p.apellido}, {p.nombre}
                                        </Link>
                                        <div style={{ fontSize: '0.7rem', color: '#9ca3af' }}>{p.legajo}</div>
                                    </td>
                                    {dias.map(dia => {
                                        const estado = matriz?.[p.id]?.[dia];
                                        const e = estado ? ESTADOS[estado] : null;
                                        const finde = [0, 6].includes(diaSemana(dia));
                                        const feriado = feriadosDelMes?.[dia];
                                        return (
                                            <td key={dia} style={{ ...td, backgroundColor: !e && (finde || feriado) ? '#fafafa' : undefined }}>
                                                {e ? (
                                                    <span title={e.label} style={{ display: 'inline-block', backgroundColor: e.bg, color: e.color, borderRadius: '0.25rem', padding: '0.15rem 0', width: '1.8rem', fontSize: '0.65rem', fontWeight: '700' }}>
                                                        {e.code}
                                                    </span>
                                                ) : feriado ? (
                                                    <span title={feriado.descripcion} style={{ color: '#fca5a5' }}>—</span>
                                                ) : finde ? (
                                                    <span style={{ color: '#e5e7eb' }}>—</span>
                                                ) : (
                                                    <span style={{ color: '#e5e7eb' }}>·</span>
                                                )}
                                            </td>
                                        );
                                    })}
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
                {personal.length === 0 && (
                    <div style={{ padding: '3rem', textAlign: 'center', color: '#9ca3af' }}>No hay personal para mostrar.</div>
                )}
            </div>
        </Layout>
    );
}
