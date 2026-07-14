import { Head, Link, usePage } from '@inertiajs/react';
import Layout from '@/Components/Layout';

const AREA_COLORES = {
    matematica: 'bg-blue-100 text-blue-800',
    lengua: 'bg-green-100 text-green-800',
    ciencias: 'bg-yellow-100 text-yellow-800',
};

const TIPO_ICONOS = {
    accion: '⚡',
    estrategia: '🧠',
    puzzle: '🧩',
};

export default function Galeria({ alumno, seccion, juegos }) {
    return (
        <Layout>
            <Head title={`Juegos de ${alumno.nombre}`} />

            <div className="p-6 max-w-5xl mx-auto">
                {/* Encabezado */}
                <div className="mb-8 bg-gradient-to-r from-purple-600 to-indigo-600 rounded-2xl p-6 text-white shadow-lg">
                    <h1 className="text-3xl font-bold mb-1">
                        🎮 Zona de Juegos
                    </h1>
                    <p className="text-purple-200 text-lg">
                        {alumno.nombre} {alumno.apellido} — {seccion.grado}° grado, División {seccion.division}
                    </p>
                </div>

                {juegos.length === 0 ? (
                    <div className="text-center py-16">
                        <div className="text-6xl mb-4">😴</div>
                        <h2 className="text-xl font-semibold text-gray-600 mb-2">
                            Tu docente no habilitó juegos aún
                        </h2>
                        <p className="text-gray-400">
                            Cuando habilite algún juego, aparecerá acá.
                        </p>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                        {juegos.map((juego) => (
                            <Link
                                key={juego.id}
                                href={route('juegos.jugar', { juego: juego.id, alumno_id: alumno.id })}
                                className="group block bg-white rounded-2xl shadow-md hover:shadow-xl transition-all duration-200 overflow-hidden border border-gray-100 hover:-translate-y-1"
                            >
                                {/* Tarjeta de juego */}
                                <div className="bg-gradient-to-br from-indigo-50 to-purple-50 p-8 flex items-center justify-center text-6xl">
                                    {TIPO_ICONOS[juego.tipo] ?? '🎯'}
                                </div>
                                <div className="p-4">
                                    <div className="flex items-start justify-between gap-2 mb-2">
                                        <h3 className="font-bold text-gray-800 text-base leading-tight">
                                            {juego.nombre}
                                        </h3>
                                        <span className={`text-xs px-2 py-1 rounded-full font-medium shrink-0 ${AREA_COLORES[juego.area] ?? 'bg-gray-100 text-gray-600'}`}>
                                            {juego.area}
                                        </span>
                                    </div>
                                    <p className="text-gray-500 text-sm">{juego.descripcion}</p>
                                    <div className="mt-3 flex items-center gap-1 text-indigo-600 font-medium text-sm group-hover:gap-2 transition-all">
                                        ¡Jugar! <span>→</span>
                                    </div>
                                </div>
                            </Link>
                        ))}
                    </div>
                )}
            </div>
        </Layout>
    );
}