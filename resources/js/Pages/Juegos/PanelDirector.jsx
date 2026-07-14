import { Head, router, usePage } from '@inertiajs/react';
import { useState } from 'react';
import Layout from '@/Components/Layout';

const TIPO_ICON  = { accion: '⚡', estrategia: '🧠', puzzle: '🧩' };
const AREA_COLOR = {
    matematica: { bg: '#dbeafe', text: '#1d4ed8' },
    lengua:     { bg: '#dcfce7', text: '#15803d' },
    ciencias:   { bg: '#fef9c3', text: '#a16207' },
};

export default function PanelDirector() {
    const { secciones, juegos, flash } = usePage().props;

    // juegos viene como { "1": [...], "2": [...], ... } — agrupar por grado
    const grados = Object.keys(juegos ?? {}).map(Number).sort((a, b) => a - b);

    const [gradoActivo, setGradoActivo]     = useState(grados[0] ?? 1);
    const [seccionActiva, setSeccionActiva] = useState(null);

    // Secciones del grado seleccionado
    const seccionesDelGrado = (secciones ?? []).filter(s => s.grado === gradoActivo);

    // Si no hay sección seleccionada, tomar la primera del grado activo
    const seccionId = seccionActiva ?? seccionesDelGrado[0]?.id ?? null;
    const seccion   = (secciones ?? []).find(s => s.id === seccionId);

    const juegosDelGrado    = (juegos ?? {})[gradoActivo] ?? [];
    const habilitadosIds    = seccion?.juegos?.map(j => j.id) ?? [];
    const totalHabilitados  = habilitadosIds.length;

    const toggle = (juegoId) => {
        router.post(route('juegos.habilitar'), {
            juego_id:   juegoId,
            seccion_id: seccionId,
        });
    };

    return (
        <Layout titulo="Panel del Director — Juegos">
            <Head title="Panel Director — Juegos" />

            <div className="p-6 max-w-5xl mx-auto">

                {/* Header */}
                <div className="mb-6 bg-gradient-to-r from-indigo-600 to-purple-700 rounded-2xl p-6 text-white shadow-lg">
                    <h1 className="text-2xl font-bold mb-1">🎮 Gestión de Juegos Didácticos</h1>
                    <p className="text-indigo-200 text-sm">
                        Habilitá o deshabilitá juegos para cada sección del ciclo lectivo activo.
                    </p>
                </div>

                {flash?.success && (
                    <div className="mb-4 bg-green-50 border border-green-200 rounded-xl p-3 text-green-800 text-sm">
                        ✓ {flash.success}
                    </div>
                )}

                <div className="grid grid-cols-12 gap-6">

                    {/* ── Columna izquierda: selección grado + sección ── */}
                    <div className="col-span-3">
                        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
                            <div className="p-3 bg-gray-50 border-b border-gray-100">
                                <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide">
                                    Grado
                                </p>
                            </div>
                            {grados.map(g => (
                                <button
                                    key={g}
                                    onClick={() => { setGradoActivo(g); setSeccionActiva(null); }}
                                    className={`w-full text-left px-4 py-2.5 text-sm font-medium border-b border-gray-50 transition-colors ${
                                        gradoActivo === g
                                            ? 'bg-indigo-50 text-indigo-700'
                                            : 'text-gray-700 hover:bg-gray-50'
                                    }`}
                                >
                                    {g}° grado
                                </button>
                            ))}
                        </div>

                        {seccionesDelGrado.length > 0 && (
                            <div className="mt-4 bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
                                <div className="p-3 bg-gray-50 border-b border-gray-100">
                                    <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide">
                                        Sección
                                    </p>
                                </div>
                                {seccionesDelGrado.map(s => (
                                    <button
                                        key={s.id}
                                        onClick={() => setSeccionActiva(s.id)}
                                        className={`w-full text-left px-4 py-2.5 text-sm font-medium border-b border-gray-50 transition-colors ${
                                            seccionId === s.id
                                                ? 'bg-purple-50 text-purple-700'
                                                : 'text-gray-700 hover:bg-gray-50'
                                        }`}
                                    >
                                        {s.division} — {s.turno}
                                        <span className="ml-1 text-xs text-gray-400">
                                            ({s.juegos?.length ?? 0} juegos)
                                        </span>
                                    </button>
                                ))}
                            </div>
                        )}
                    </div>

                    {/* ── Columna derecha: lista de juegos ── */}
                    <div className="col-span-9">
                        {!seccionId ? (
                            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-10 text-center text-gray-400">
                                <p className="text-4xl mb-3">🏫</p>
                                <p className="font-medium">No hay secciones activas para este grado.</p>
                            </div>
                        ) : (
                            <>
                                {/* Stats rápidos */}
                                <div className="grid grid-cols-3 gap-3 mb-4">
                                    {[
                                        { label: 'Juegos disponibles', value: juegosDelGrado.length, color: 'text-indigo-600' },
                                        { label: 'Juegos habilitados', value: totalHabilitados, color: 'text-green-600' },
                                        { label: 'Sin habilitar', value: juegosDelGrado.length - totalHabilitados, color: 'text-amber-600' },
                                    ].map(({ label, value, color }) => (
                                        <div key={label} className="bg-white rounded-xl border border-gray-100 shadow-sm p-4 text-center">
                                            <p className={`text-2xl font-bold ${color}`}>{value}</p>
                                            <p className="text-xs text-gray-500 mt-0.5">{label}</p>
                                        </div>
                                    ))}
                                </div>

                                {/* Lista de juegos */}
                                <div className="bg-white rounded-2xl border border-gray-100 shadow-sm divide-y divide-gray-50">
                                    {juegosDelGrado.length === 0 && (
                                        <p className="p-6 text-gray-400 text-sm">
                                            No hay juegos asignados a este grado todavía.
                                        </p>
                                    )}
                                    {juegosDelGrado.map(juego => {
                                        const habilitado = habilitadosIds.includes(juego.id);
                                        const area       = AREA_COLOR[juego.area] ?? { bg: '#f3f4f6', text: '#374151' };

                                        return (
                                            <div key={juego.id} className="flex items-center gap-4 p-4">
                                                {/* Icono */}
                                                <div className="w-10 h-10 rounded-xl bg-indigo-50 flex items-center justify-center text-xl flex-shrink-0">
                                                    {TIPO_ICON[juego.tipo] ?? '🎯'}
                                                </div>

                                                {/* Info */}
                                                <div className="flex-1 min-w-0">
                                                    <div className="flex items-center gap-2 mb-0.5">
                                                        <p className="font-semibold text-gray-800 text-sm">{juego.nombre}</p>
                                                        <span style={{ backgroundColor: area.bg, color: area.text }}
                                                            className="text-xs px-2 py-0.5 rounded-full font-medium">
                                                            {juego.area}
                                                        </span>
                                                    </div>
                                                    <p className="text-xs text-gray-500 truncate">{juego.descripcion}</p>
                                                </div>

                                                {/* Toggle */}
                                                <button
                                                    onClick={() => toggle(juego.id)}
                                                    className={`flex-shrink-0 px-4 py-1.5 rounded-full text-xs font-bold transition-all ${
                                                        habilitado
                                                            ? 'bg-green-100 text-green-700 hover:bg-red-100 hover:text-red-600'
                                                            : 'bg-gray-100 text-gray-500 hover:bg-indigo-100 hover:text-indigo-700'
                                                    }`}
                                                >
                                                    {habilitado ? '✓ Habilitado' : '+ Habilitar'}
                                                </button>
                                            </div>
                                        );
                                    })}
                                </div>
                            </>
                        )}
                    </div>
                </div>
            </div>
        </Layout>
    );
}
