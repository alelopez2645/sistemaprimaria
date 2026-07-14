import { useState } from 'react';
import { router, usePage } from '@inertiajs/react';
import Layout from '../../Components/Layout';

export default function AusentismoIndex() {
    const { datos, personal, mes: mesInicial, filtroPersonalId } = usePage().props;

    const [mes,        setMes]        = useState(mesInicial || new Date().toISOString().slice(0, 7));
    const [personalId, setPersonalId] = useState(filtroPersonalId || '');

    const filtrar = () => {
        router.get('/reportes/ausentismo', { mes, personal_id: personalId || undefined });
    };

    const exportar = (formato) => {
        const params = new URLSearchParams({ mes });
        if (personalId) params.set('personal_id', personalId);
        window.open(`/reportes/ausentismo/exportar-${formato}?${params}`, '_blank');
    };

    const alertaColor = (pct) => {
        if (pct >= 30) return { backgroundColor: '#fee2e2', color: '#991b1b' };
        if (pct >= 20) return { backgroundColor: '#fef3c7', color: '#92400e' };
        return { backgroundColor: '#f9fafb', color: '#111827' };
    };

    const s = {
        th: { padding: '0.625rem 0.875rem', textAlign: 'left', fontSize: '0.75rem', fontWeight: '700', color: '#6b7280', textTransform: 'uppercase', letterSpacing: '0.05em', backgroundColor: '#f9fafb', borderBottom: '1px solid #e5e7eb' },
        td: { padding: '0.625rem 0.875rem', fontSize: '0.8125rem', borderBottom: '1px solid #f3f4f6' },
    };

    // Totales
    const totales = datos?.reduce((acc, r) => ({
        presentes:  acc.presentes  + r.presentes,
        ausentes:   acc.ausentes   + r.ausentes,
        total_dias: acc.total_dias + r.total_dias,
    }), { presentes: 0, ausentes: 0, total_dias: 0 }) || { presentes: 0, ausentes: 0, total_dias: 0 };

    const pctGeneral = totales.total_dias > 0 ? ((totales.ausentes / totales.total_dias) * 100).toFixed(1) : 0;

    return (
        <Layout titulo="Reporte de Ausentismo" volver="/dashboard">

            {/* Filtros */}
            <div style={{ backgroundColor: 'white', borderRadius: '0.75rem', padding: '1.25rem', boxShadow: '0 1px 4px rgba(0,0,0,0.08)', marginBottom: '1.5rem' }}>
                <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap', alignItems: 'flex-end' }}>
                    <div>
                        <label style={{ display: 'block', fontSize: '0.8125rem', fontWeight: '600', color: '#374151', marginBottom: '0.375rem' }}>Mes</label>
                        <input type="month" value={mes} onChange={e => setMes(e.target.value)}
                            style={{ padding: '0.5rem 0.75rem', border: '1.5px solid #d1d5db', borderRadius: '0.5rem', fontSize: '0.875rem' }} />
                    </div>
                    <div>
                        <label style={{ display: 'block', fontSize: '0.8125rem', fontWeight: '600', color: '#374151', marginBottom: '0.375rem' }}>Personal (opcional)</label>
                        <select value={personalId} onChange={e => setPersonalId(e.target.value)}
                            style={{ padding: '0.5rem 0.75rem', border: '1.5px solid #d1d5db', borderRadius: '0.5rem', fontSize: '0.875rem', minWidth: '220px' }}>
                            <option value="">Todos</option>
                            {personal?.map(p => (
                                <option key={p.id} value={p.id}>{p.apellido}, {p.nombre} ({p.legajo})</option>
                            ))}
                        </select>
                    </div>
                    <button onClick={filtrar} style={{ padding: '0.5rem 1.25rem', backgroundColor: '#2563eb', color: 'white', border: 'none', borderRadius: '0.5rem', cursor: 'pointer', fontWeight: '600', fontSize: '0.875rem' }}>
                        Filtrar
                    </button>
                    <div style={{ marginLeft: 'auto', display: 'flex', gap: '0.5rem' }}>
                        <button onClick={() => exportar('pdf')} style={{ padding: '0.5rem 1rem', backgroundColor: '#dc2626', color: 'white', border: 'none', borderRadius: '0.5rem', cursor: 'pointer', fontWeight: '600', fontSize: '0.8125rem' }}>
                            Exportar PDF
                        </button>
                        <button onClick={() => exportar('excel')} style={{ padding: '0.5rem 1rem', backgroundColor: '#16a34a', color: 'white', border: 'none', borderRadius: '0.5rem', cursor: 'pointer', fontWeight: '600', fontSize: '0.8125rem' }}>
                            Exportar Excel
                        </button>
                    </div>
                </div>
            </div>

            {/* KPIs */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))', gap: '1rem', marginBottom: '1.5rem' }}>
                {[
                    { label: 'Personal analizado', valor: datos?.length || 0, color: '#3b82f6' },
                    { label: 'Total dias registrados', valor: totales.total_dias, color: '#6b7280' },
                    { label: 'Dias presentes', valor: totales.presentes, color: '#16a34a' },
                    { label: 'Dias ausentes', valor: totales.ausentes, color: '#dc2626' },
                    { label: 'Ausentismo general', valor: pctGeneral + '%', color: pctGeneral >= 20 ? '#dc2626' : '#f59e0b' },
                ].map(k => (
                    <div key={k.label} style={{ backgroundColor: 'white', borderRadius: '0.5rem', padding: '1rem', boxShadow: '0 1px 4px rgba(0,0,0,0.06)', borderTop: `3px solid ${k.color}` }}>
                        <p style={{ margin: '0 0 0.25rem', fontSize: '0.7rem', color: '#6b7280', textTransform: 'uppercase', fontWeight: '700', letterSpacing: '0.05em' }}>{k.label}</p>
                        <p style={{ margin: 0, fontSize: '1.75rem', fontWeight: '800', color: k.color }}>{k.valor}</p>
                    </div>
                ))}
            </div>

            {/* Tabla */}
            <div style={{ backgroundColor: 'white', borderRadius: '0.75rem', boxShadow: '0 1px 4px rgba(0,0,0,0.08)', overflow: 'hidden' }}>
                {datos?.length === 0 ? (
                    <div style={{ padding: '3rem', textAlign: 'center', color: '#9ca3af' }}>
                        <p style={{ fontSize: '2rem', margin: '0 0 0.5rem' }}>📅</p>
                        <p style={{ margin: 0 }}>No hay registros de asistencia para este periodo.</p>
                    </div>
                ) : (
                    <div style={{ overflowX: 'auto' }}>
                        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                            <thead>
                                <tr>
                                    <th style={s.th}>Legajo</th>
                                    <th style={s.th}>Apellido y nombre</th>
                                    <th style={s.th}>Tipo</th>
                                    <th style={{ ...s.th, textAlign: 'center' }}>Presentes</th>
                                    <th style={{ ...s.th, textAlign: 'center' }}>Ausentes</th>
                                    <th style={{ ...s.th, textAlign: 'center' }}>Lic. c/goce</th>
                                    <th style={{ ...s.th, textAlign: 'center' }}>Lic. s/goce</th>
                                    <th style={{ ...s.th, textAlign: 'center' }}>Art. med.</th>
                                    <th style={{ ...s.th, textAlign: 'center' }}>Paro</th>
                                    <th style={{ ...s.th, textAlign: 'center' }}>% Ausent.</th>
                                </tr>
                            </thead>
                            <tbody>
                                {datos?.map(r => (
                                    <tr key={r.id} style={alertaColor(r.porcentaje_ausentismo)}>
                                        <td style={s.td}><code style={{ fontSize: '0.75rem' }}>{r.legajo}</code></td>
                                        <td style={{ ...s.td, fontWeight: '500' }}>
                                            {r.nombre}
                                            {r.alerta && <span style={{ marginLeft: '0.5rem', backgroundColor: '#fef3c7', color: '#92400e', padding: '0.125rem 0.5rem', borderRadius: '9999px', fontSize: '0.65rem', fontWeight: '700' }}>ALERTA</span>}
                                        </td>
                                        <td style={s.td}><span style={{ textTransform: 'capitalize' }}>{r.tipo}</span></td>
                                        <td style={{ ...s.td, textAlign: 'center', color: '#16a34a', fontWeight: '600' }}>{r.presentes}</td>
                                        <td style={{ ...s.td, textAlign: 'center', color: '#dc2626', fontWeight: '600' }}>{r.ausentes}</td>
                                        <td style={{ ...s.td, textAlign: 'center' }}>{r.licencia_con_goce}</td>
                                        <td style={{ ...s.td, textAlign: 'center' }}>{r.licencia_sin_goce}</td>
                                        <td style={{ ...s.td, textAlign: 'center' }}>{r.articulo_medico}</td>
                                        <td style={{ ...s.td, textAlign: 'center' }}>{r.paro}</td>
                                        <td style={{ ...s.td, textAlign: 'center', fontWeight: '700' }}>
                                            <span style={{ backgroundColor: r.porcentaje_ausentismo >= 20 ? '#fee2e2' : '#f3f4f6', color: r.porcentaje_ausentismo >= 20 ? '#991b1b' : '#374151', padding: '0.125rem 0.5rem', borderRadius: '0.25rem' }}>
                                                {r.porcentaje_ausentismo}%
                                            </span>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>

            <p style={{ marginTop: '0.75rem', fontSize: '0.75rem', color: '#9ca3af' }}>
                Alerta en rojo: ausentismo igual o mayor al 20%. Alerta en amarillo: igual o mayor al 20%.
            </p>
        </Layout>
    );
}
