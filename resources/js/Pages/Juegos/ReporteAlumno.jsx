import { Head, Link, usePage } from '@inertiajs/react';
import Layout from '@/Components/Layout';

const TIPO_ICON  = { accion: '⚡', estrategia: '🧠', puzzle: '🧩' };
const LOGRO_ICON = ['🥇', '🏆', '⭐', '🎖', '🎯', '🚀', '💎', '🌟', '🔥', '👑'];

function BarProgreso({ valor, max = 200, color = '#6366f1' }) {
    const pct = Math.min(100, Math.round((valor / max) * 100));
    return (
        <div style={{ background: '#f3f4f6', borderRadius: '9999px', height: '6px', overflow: 'hidden' }}>
            <div style={{ height: '100%', width: `${pct}%`, backgroundColor: color, borderRadius: '9999px', transition: 'width .4s' }} />
        </div>
    );
}

export default function ReporteAlumno() {
    const { alumno, progresos, logros } = usePage().props;

    // progresos viene groupBy juego_id: { "1": [...partidas], "3": [...] }
    const entradasProgresos = Object.values(progresos ?? {});
    const totalPartidas     = entradasProgresos.reduce((s, p) => s + p.length, 0);
    const mejoresPuntajes   = entradasProgresos.map(partidas => Math.max(...partidas.map(p => p.puntaje)));
    const mejorGlobal       = mejoresPuntajes.length ? Math.max(...mejoresPuntajes) : 0;
    const promedio          = totalPartidas
        ? Math.round(entradasProgresos.flat().reduce((s, p) => s + p.puntaje, 0) / totalPartidas)
        : 0;

    return (
        <Layout titulo={`Reporte de ${alumno.apellido}, ${alumno.nombre}`}>
            <Head title={`Progreso — ${alumno.nombre}`} />

            <div className="p-6 max-w-5xl mx-auto">

                {/* ── Header ── */}
                <div className="mb-6 bg-gradient-to-r from-purple-600 to-indigo-600 rounded-2xl p-6 text-white shadow-lg flex justify-between items-center">
                    <div>
                        <h1 className="text-2xl font-bold">
                            📊 {alumno.apellido}, {alumno.nombre}
                        </h1>
                        <p className="text-purple-200 text-sm mt-1">
                            Legajo {alumno.legajo} · Reporte de progreso en juegos didácticos
                        </p>
                    </div>
                    <Link
                        href={route('juegos.panel-docente')}
                        className="text-sm bg-white/20 hover:bg-white/30 text-white px-4 py-2 rounded-xl transition-colors"
                    >
                        ← Panel docente
                    </Link>
                </div>

                {/* ── Stats globales ── */}
                <div className="grid grid-cols-4 gap-4 mb-6">
                    {[
                        { label: 'Partidas jugadas',   value: totalPartidas,          color: 'text-indigo-600' },
                        { label: 'Juegos distintos',   value: entradasProgresos.length, color: 'text-purple-600' },
                        { label: 'Mejor puntaje',      value: mejorGlobal,             color: 'text-green-600' },
                        { label: 'Puntaje promedio',   value: promedio,                color: 'text-amber-600' },
                    ].map(({ label, value, color }) => (
                        <div key={label} className="bg-white rounded-2xl border border-gray-100 shadow-sm p-4 text-center">
                            <p className={`text-2xl font-bold ${color}`}>{value}</p>
                            <p className="text-xs text-gray-500 mt-1">{label}</p>
                        </div>
                    ))}
                </div>

                <div className="grid grid-cols-12 gap-6">

                    {/* ── Juegos ── */}
                    <div className="col-span-8">
                        <h2 className="text-base font-bold text-gray-700 mb-3">Historial por juego</h2>

                        {entradasProgresos.length === 0 ? (
                            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-10 text-center text-gray-400">
                                <p className="text-4xl mb-3">🎮</p>
                                <p className="font-medium">Todavía no jugó ninguna partida.</p>
                            </div>
                        ) : (
                            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm divide-y divide-gray-50">
                                {entradasProgresos.map(partidas => {
                                    const juego      = partidas[0]?.juego;
                                    if (!juego) return null;
                                    const mejor      = Math.max(...partidas.map(p => p.puntaje));
                                    const ultPartida = partidas[0];
                                    const precision  = ultPartida?.respuestas_totales > 0
                                        ? Math.round((ultPartida.respuestas_correctas / ultPartida.respuestas_totales) * 100)
                                        : null;

                                    return (
                                        <div key={juego.id} className="p-4">
                                            <div className="flex items-start gap-3">
                                                <div className="w-9 h-9 rounded-xl bg-indigo-50 flex items-center justify-center text-lg flex-shrink-0">
                                                    {TIPO_ICON[juego.tipo] ?? '🎯'}
                                                </div>
                                                <div className="flex-1 min-w-0">
                                                    <div className="flex justify-between items-center mb-1">
                                                        <p className="font-semibold text-gray-800 text-sm">{juego.nombre}</p>
                                                        <div className="flex items-center gap-3 text-xs text-gray-500">
                                                            <span>{partidas.length} partida{partidas.length > 1 ? 's' : ''}</span>
                                                            <span className="font-bold text-indigo-600">Mejor: {mejor} pts</span>
                                                        </div>
                                                    </div>
                                                    <BarProgreso valor={mejor} max={200} />
                                                    {precision !== null && (
                                                        <p className="text-xs text-gray-400 mt-1">
                                                            Última partida: {precision}% de precisión
                                                            {ultPartida.tiempo_segundos && ` · ${ultPartida.tiempo_segundos}s`}
                                                        </p>
                                                    )}
                                                </div>
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        )}
                    </div>

                    {/* ── Logros ── */}
                    <div className="col-span-4">
                        <h2 className="text-base font-bold text-gray-700 mb-3">
                            Logros desbloqueados
                            <span className="ml-2 text-sm font-normal text-gray-400">
                                ({(logros ?? []).length})
                            </span>
                        </h2>

                        {(logros ?? []).length === 0 ? (
                            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 text-center text-gray-400">
                                <p className="text-3xl mb-2">🔒</p>
                                <p className="text-sm font-medium">Sin logros todavía.</p>
                                <p className="text-xs mt-1">¡Jugá más partidas para desbloquearlos!</p>
                            </div>
                        ) : (
                            <div className="flex flex-col gap-2">
                                {logros.map((logro, i) => (
                                    <div key={logro.id} className="bg-white rounded-xl border border-yellow-100 shadow-sm p-3 flex items-center gap-3">
                                        <span className="text-2xl">{LOGRO_ICON[i % LOGRO_ICON.length]}</span>
                                        <div className="min-w-0">
                                            <p className="font-semibold text-gray-800 text-sm">{logro.nombre}</p>
                                            <p className="text-xs text-gray-500 truncate">{logro.descripcion}</p>
                                            {logro.pivot?.fecha_obtencion && (
                                                <p className="text-xs text-amber-500 mt-0.5">
                                                    {new Date(logro.pivot.fecha_obtencion).toLocaleDateString('es-AR')}
                                                </p>
                                            )}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </Layout>
    );
}
