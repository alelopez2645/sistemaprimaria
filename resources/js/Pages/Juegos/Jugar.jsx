import { Head, Link } from '@inertiajs/react';
import { lazy, Suspense } from 'react';
import Layout from '@/Components/Layout';

// Importar todos los juegos disponibles
const juegosDisponibles = {
    GuerraDeCartasMagicas:    lazy(() => import('./Juegos/GuerraDeCartasMagicas')),
    CarreraNumerica:          lazy(() => import('./Juegos/CarreraNumerica')),
    PescaDeFiguras:           lazy(() => import('./Juegos/PescaDeFiguras')),
    MaquinaValorPosicional:   lazy(() => import('./Juegos/MaquinaValorPosicional')),
    KioscoDonaRosa:           lazy(() => import('./Juegos/KioscoDonaRosa')),
    EscaladaDeRestas:         lazy(() => import('./Juegos/EscaladaDeRestas')),
    TesoroDePalitos:          lazy(() => import('./Juegos/TesoroDePalitos')),
    TiroAlBlanco:             lazy(() => import('./Juegos/TiroAlBlanco')),
    FortalezaDeTablas:        lazy(() => import('./Juegos/FortalezaDeTablas')),
    GatoMultiplicador:        lazy(() => import('./Juegos/GatoMultiplicador')),
    FraccionesEnLaPizzeria:   lazy(() => import('./Juegos/FraccionesEnLaPizzeria')),
    DueloDeMultiplicaciones:  lazy(() => import('./Juegos/DueloDeMultiplicaciones')),
    ConstructorDeAreas:       lazy(() => import('./Juegos/ConstructorDeAreas')),
    BodegonDeDecimales:       lazy(() => import('./Juegos/BodegonDeDecimales')),
    MisionEspacialMultiplos:  lazy(() => import('./Juegos/MisionEspacialMultiplos')),
    DueloDeProporciones:      lazy(() => import('./Juegos/DueloDeProporciones')),
    ExploradoresDeNegativos:  lazy(() => import('./Juegos/ExploradoresDeNegativos')),
    PlantaDeProcesos:         lazy(() => import('./Juegos/PlantaDeProcesos')),
    OfensivaDeOfertas:        lazy(() => import('./Juegos/OfensivaDeOfertas')),
    ElDadoInjusto:            lazy(() => import('./Juegos/ElDadoInjusto')),
    MisterioDeLasEcuaciones:  lazy(() => import('./Juegos/MisterioDeLasEcuaciones')),
};

export default function Jugar({ juego, alumno, returnUrl = null }) {
    const JuegoComponente = juegosDisponibles[juego.componente_react];

    return (
        <Layout>
            <Head title={juego.nombre} />
            <div className="p-4 max-w-3xl mx-auto">

                {/* Header con back-button condicional */}
                <div className="mb-4 flex items-center gap-3">
                    {returnUrl && (
                        <Link
                            href={returnUrl}
                            className="text-sm text-gray-500 hover:text-indigo-600 transition-colors flex items-center gap-1"
                        >
                            ← Volver
                        </Link>
                    )}
                    <div>
                        <h1 className="text-2xl font-bold text-gray-800 leading-tight">
                            {juego.nombre}
                        </h1>
                        <p className="text-gray-500 text-sm">
                            Jugando: {alumno.apellido}, {alumno.nombre}
                        </p>
                    </div>
                </div>

                <Suspense fallback={
                    <div className="flex items-center justify-center h-64 text-gray-400 bg-white rounded-2xl border border-gray-100">
                        <div className="text-center">
                            <p className="text-4xl mb-2">⏳</p>
                            <p>Cargando juego…</p>
                        </div>
                    </div>
                }>
                    {JuegoComponente
                        ? <JuegoComponente alumno={alumno} juego={juego} />
                        : (
                            <div className="bg-red-50 border border-red-200 rounded-2xl p-8 text-center">
                                <p className="text-2xl mb-2">⚠</p>
                                <p className="text-red-700 font-medium">Juego no disponible.</p>
                                <p className="text-red-500 text-sm mt-1">
                                    Componente <code>{juego.componente_react}</code> no encontrado.
                                </p>
                            </div>
                        )
                    }
                </Suspense>
            </div>
        </Layout>
    );
}
