import { useState, useEffect } from 'react';
import axios from 'axios';

export default function GuerraDeCartasMagicas({ alumno, juego }) {
    const [cartaJugador, setCartaJugador] = useState(null);
    const [cartaIA, setCartaIA] = useState(null);
    const [puntaje, setPuntaje] = useState(0);
    const [ronda, setRonda] = useState(1);
    const [totalRondas] = useState(10);
    const [resultado, setResultado] = useState(null); // 'ganaste' | 'perdiste' | 'empate'
    const [juegoTerminado, setJuegoTerminado] = useState(false);
    const [esperando, setEsperando] = useState(false);
    const [inicio] = useState(Date.now());

    const nuevaRonda = () => {
        const c1 = Math.floor(Math.random() * 10) + 1;
        const c2 = Math.floor(Math.random() * 10) + 1;
        setCartaJugador(c1);
        setCartaIA(c2);
        setResultado(null);
        setEsperando(true);
    };

    const elegir = (operador) => {
        if (!esperando || resultado) return;

        let correcto = false;
        if (operador === '>' && cartaJugador > cartaIA) correcto = true;
        if (operador === '<' && cartaJugador < cartaIA) correcto = true;
        if (operador === '=' && cartaJugador === cartaIA) correcto = true;

        const nuevoPuntaje = correcto ? puntaje + 10 : puntaje;
        setPuntaje(nuevoPuntaje);
        setResultado(correcto ? 'ganaste' : 'perdiste');
        setEsperando(false);

        setTimeout(() => {
            if (ronda >= totalRondas) {
                terminarJuego(nuevoPuntaje);
            } else {
                setRonda(r => r + 1);
                nuevaRonda();
            }
        }, 1200);
    };

    const terminarJuego = async (puntajeFinal) => {
        setJuegoTerminado(true);
        const tiempoSegundos = Math.floor((Date.now() - inicio) / 1000);

        await axios.post(route('juegos.progreso.store'), {
            alumno_id: alumno.id,
            juego_id: juego.id,
            puntaje: puntajeFinal,
            tiempo_segundos: tiempoSegundos,
            respuestas_correctas: puntajeFinal / 10,
            respuestas_totales: totalRondas,
        }).catch(() => {});
    };

    useEffect(() => { nuevaRonda(); }, []);

    if (juegoTerminado) {
        return (
            <div className="text-center py-16">
                <div className="text-6xl mb-4">🏆</div>
                <h2 className="text-3xl font-bold text-gray-800 mb-2">¡Juego terminado!</h2>
                <p className="text-xl text-gray-600 mb-6">Puntaje final: <strong>{puntaje}</strong> / {totalRondas * 10}</p>
                <button
                    onClick={() => window.location.reload()}
                    className="bg-indigo-600 text-white px-6 py-3 rounded-xl font-semibold hover:bg-indigo-700 transition"
                >
                    Jugar de nuevo
                </button>
            </div>
        );
    }

    return (
        <div className="bg-gradient-to-br from-purple-50 to-indigo-50 rounded-2xl p-8 text-center shadow-inner">
            {/* Progreso */}
            <div className="flex justify-between text-sm text-gray-500 mb-6">
                <span>Ronda {ronda} / {totalRondas}</span>
                <span>Puntaje: <strong>{puntaje}</strong></span>
            </div>

            {/* Cartas */}
            <div className="flex items-center justify-center gap-8 mb-10">
                {/* Carta del jugador */}
                <div className="flex flex-col items-center gap-2">
                    <p className="text-sm text-gray-500 font-medium">Tu carta</p>
                    <div className="w-28 h-40 bg-white rounded-2xl shadow-lg border-2 border-indigo-200 flex items-center justify-center text-6xl font-black text-indigo-700">
                        {cartaJugador}
                    </div>
                </div>

                {/* Indicador de resultado */}
                <div className="text-4xl font-bold min-w-[3rem]">
                    {resultado === 'ganaste' ? '✅' : resultado === 'perdiste' ? '❌' : resultado === 'empate' ? '🤝' : '❓'}
                </div>

                {/* Carta de la IA */}
                <div className="flex flex-col items-center gap-2">
                    <p className="text-sm text-gray-500 font-medium">Carta rival</p>
                    <div className="w-28 h-40 bg-white rounded-2xl shadow-lg border-2 border-red-200 flex items-center justify-center text-6xl font-black text-red-500">
                        {cartaIA}
                    </div>
                </div>
            </div>

            {/* Botones de respuesta */}
            <p className="text-gray-600 font-medium mb-4">¿Tu carta es…?</p>
            <div className="flex gap-4 justify-center">
                {['>', '=', '<'].map(op => (
                    <button
                        key={op}
                        onClick={() => elegir(op)}
                        disabled={!esperando}
                        className="w-20 h-20 text-3xl font-bold rounded-2xl shadow-md
                            bg-white border-2 border-gray-200
                            hover:bg-indigo-600 hover:text-white hover:border-indigo-600
                            disabled:opacity-40 disabled:cursor-not-allowed transition-all"
                    >
                        {op}
                    </button>
                ))}
            </div>
        </div>
    );
}