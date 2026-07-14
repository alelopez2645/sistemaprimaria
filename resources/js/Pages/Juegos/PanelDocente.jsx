import { Head, router, usePage } from '@inertiajs/react';
import { useState } from 'react';
import Layout from '@/Components/Layout';

export default function PanelDocente({ secciones, todosLosJuegos }) {
    const [seccionActiva, setSeccionActiva] = useState(secciones[0]?.id ?? null);
    const seccion = secciones.find(s => s.id === seccionActiva);

    const toggleJuego = (juegoId) => {
        router.post(route('juegos.habilitar'), {
            juego_id: juegoId,
            seccion_id: seccionActiva,
        });
    };

    const juegosDelGrado = seccion
        ? (todosLosJuegos[seccion.grado] ?? [])
        : [];

    const juegoHabilitadoIds = seccion?.juegos?.map(j => j.id) ?? [];

    return (
        <Layout>
            <Head title="Panel de Juegos — Docente" />

            <div className="p-6 max-w-4xl mx-auto">
                <h1 className="text-2xl font-bold text-gray-800 mb-6">
                    🎮 Gestión de Juegos Didácticos
                </h1>

                {/* Selector de sección */}
                <div className="mb-6">
                    <label className="block text-sm font-medium text-gray-700 mb-1">Mi sección</label>
                    <select
                        className="border rounded-lg px-3 py-2 w-full max-w-xs"
                        value={seccionActiva ?? ''}
                        onChange={e => setSeccionActiva(Number(e.target.value))}
                    >
                        {secciones.map(s => (
                            <option key={s.id} value={s.id}>
                                {s.grado}° grado — División {s.division} ({s.turno})
                            </option>
                        ))}
                    </select>
                </div>

                {/* Lista de juegos con toggle */}
                <div className="bg-white rounded-2xl shadow divide-y divide-gray-100">
                    {juegosDelGrado.length === 0 && (
                        <p className="p-6 text-gray-400">No hay juegos para este grado.</p>
                    )}
                    {juegosDelGrado.map(juego => {
                        const habilitado = juegoHabilitadoIds.includes(juego.id);
                        return (
                            <div key={juego.id} className="flex items-center justify-between p-4">
                                <div>
                                    <p className="font-semibold text-gray-800">{juego.nombre}</p>
                                    <p className="text-sm text-gray-500">{juego.descripcion}</p>
                                </div>
                                <button
                                    onClick={() => toggleJuego(juego.id)}
                                    className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                                        habilitado ? 'bg-green-500' : 'bg-gray-300'
                                    }`}
                                >
                                    <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                                        habilitado ? 'translate-x-6' : 'translate-x-1'
                                    }`} />
                                </button>
                            </div>
                        );
                    })}
                </div>
            </div>
        </Layout>
    );
}