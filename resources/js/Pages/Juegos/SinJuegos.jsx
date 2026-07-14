import { Head } from '@inertiajs/react';
import Layout from '@/Components/Layout';

export default function SinJuegos({ alumno }) {
    return (
        <Layout>
            <Head title="Zona de Juegos" />

            <div className="p-6 max-w-3xl mx-auto">
                <div className="mb-8 bg-gradient-to-r from-purple-600 to-indigo-600 rounded-2xl p-6 text-white shadow-lg">
                    <h1 className="text-3xl font-bold mb-1">
                        🎮 Zona de Juegos
                    </h1>
                    <p className="text-purple-200 text-lg">
                        {alumno.nombre} {alumno.apellido}
                    </p>
                </div>

                <div className="text-center py-16">
                    <div className="text-6xl mb-4">📭</div>
                    <h2 className="text-xl font-semibold text-gray-600 mb-2">
                        Todavía no tenés una inscripción activa
                    </h2>
                    <p className="text-gray-400">
                        Cuando estés inscripto en una sección del ciclo lectivo en curso,
                        vas a poder ver acá los juegos habilitados por tu docente.
                    </p>
                </div>
            </div>
        </Layout>
    );
}
