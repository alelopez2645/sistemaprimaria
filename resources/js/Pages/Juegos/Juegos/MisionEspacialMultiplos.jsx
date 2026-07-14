import { useState, useEffect, useRef } from 'react';
import axios from 'axios';

const DURACION = 60; // segundos

function generarBifurcacion(nivel) {
    const base = [2, 3, 4, 5, 6, 7, 8, 9][Math.floor(Math.random() * 8)];
    const tipo = Math.random() > 0.5 ? 'multiplo' : 'divisor';
    // Camino correcto
    let correcto;
    if (tipo === 'multiplo') {
        correcto = base * (Math.floor(Math.random() * 9) + 2); // múltiplo de base
    } else {
        // Divisor: elegimos un número que divida a base
        const divisores = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10].filter(d => base % d === 0);
        correcto = divisores[Math.floor(Math.random() * divisores.length)];
    }
    // Incorrecto
    let incorrecto;
    do {
        incorrecto = Math.floor(Math.random() * 50) + 2;
    } while (
        (tipo === 'multiplo' && incorrecto % base === 0) ||
        (tipo === 'divisor'  && base % incorrecto === 0) ||
        incorrecto === correcto
    );
    const orden = Math.random() > 0.5 ? [correcto, incorrecto] : [incorrecto, correcto];
    return { base, tipo, correcto, opciones: orden };
}

export default function MisionEspacialMultiplos({ alumno, juego }) {
    const [tiempo, setTiempo]       = useState(DURACION);
    const [bif, setBif]             = useState(() => generarBifurcacion(1));
    const [aciertos, setAciertos]   = useState(0);
    const [errores, setErrores]     = useState(0);
    const [feedback, setFeedback]   = useState(null);
    const [terminado, setTerminado] = useState(false);
    const [ronda, setRonda]         = useState(0);
    const [inicio] = useState(Date.now());

    useEffect(() => {
        if (terminado) return;
        const id = setInterval(() => {
            setTiempo(t => {
                if (t <= 1) { clearInterval(id); finalizar(); return 0; }
                return t - 1;
            });
        }, 1000);
        return () => clearInterval(id);
    }, [terminado]);

    const elegir = (op) => {
        if (feedback || terminado) return;
        const ok = op === bif.correcto;
        setFeedback(ok ? 'ok' : 'error');
        if (ok) setAciertos(a => a + 1);
        else    setErrores(e => e + 1);
        setTimeout(() => {
            setFeedback(null);
            setBif(generarBifurcacion(ronda));
            setRonda(r => r + 1);
        }, 600);
    };

    const finalizar = async () => {
        setTerminado(true);
        const seg = Math.floor((Date.now() - inicio) / 1000);
        await axios.post(route('juegos.progreso.store'), {
            alumno_id: alumno.id, juego_id: juego.id,
            puntaje: aciertos * 10, tiempo_segundos: seg,
            respuestas_correctas: aciertos, respuestas_totales: aciertos + errores,
        }).catch(() => {});
    };

    const tiempoColor = tiempo > 30 ? 'text-green-500' : tiempo > 15 ? 'text-yellow-500' : 'text-red-500';

    if (terminado) return (
        <div className="flex flex-col items-center gap-6 py-12 text-center">
            <div className="text-7xl">🚀</div>
            <h2 className="text-3xl font-extrabold">¡Misión completada!</h2>
            <div className="flex gap-4">
                <div className="bg-indigo-50 rounded-2xl px-8 py-4">
                    <p className="text-4xl font-black text-indigo-600">{aciertos}</p>
                    <p className="text-xs text-gray-500">estrellas recogidas</p>
                </div>
                <div className="bg-red-50 rounded-2xl px-8 py-4">
                    <p className="text-4xl font-black text-red-400">{errores}</p>
                    <p className="text-xs text-gray-500">asteroides chocados</p>
                </div>
            </div>
            <button onClick={() => window.location.reload()} className="bg-indigo-600 hover:bg-indigo-700 text-white px-8 py-3 rounded-2xl font-bold shadow-lg transition">
                Nueva misión
            </button>
        </div>
    );

    return (
        <div className="flex flex-col gap-5">
            <div className="flex justify-between items-center bg-indigo-900 text-white rounded-2xl px-5 py-3">
                <span className="font-bold">⭐ {aciertos}</span>
                <span className={`text-2xl font-black tabular-nums ${tiempoColor}`}>{tiempo}s</span>
                <span className="font-bold">💥 {errores}</span>
            </div>

            {/* Espacio visual */}
            <div className="bg-gradient-to-b from-indigo-950 to-purple-950 rounded-2xl p-6 text-center relative overflow-hidden shadow-inner">
                <div className="absolute inset-0 opacity-30" style={{
                    background: 'radial-gradient(circle at 20% 30%, white 1px, transparent 1px), radial-gradient(circle at 70% 60%, white 1px, transparent 1px), radial-gradient(circle at 50% 20%, white 1px, transparent 1px)',
                    backgroundSize: '80px 80px'
                }} />
                <div className="text-5xl mb-3 relative">🚀</div>
                <div className={`bg-indigo-800 bg-opacity-80 rounded-xl px-4 py-3 inline-block relative
                    ${feedback === 'ok' ? 'ring-2 ring-green-400' : feedback === 'error' ? 'ring-2 ring-red-400' : ''}`}>
                    <p className="text-indigo-200 text-xs mb-1">
                        {bif.tipo === 'multiplo'
                            ? `¿Cuál es múltiplo de ${bif.base}?`
                            : `¿Cuál divide exactamente a ${bif.base}?`}
                    </p>
                    <p className="text-white text-lg font-bold">
                        {bif.tipo === 'multiplo' ? `Múltiplos de ${bif.base}` : `Divisores de ${bif.base}`}
                    </p>
                </div>
            </div>

            {/* Bifurcación */}
            <div className="grid grid-cols-2 gap-4">
                {bif.opciones.map((op, i) => (
                    <button key={i} onClick={() => elegir(op)}
                        className={`py-6 rounded-2xl text-2xl font-black border-2 transition-all
                            ${feedback && op === bif.correcto ? 'border-green-400 bg-green-50 text-green-700 scale-105' :
                              feedback === 'error' && op !== bif.correcto ? 'opacity-30 border-gray-100' :
                              'border-indigo-200 bg-white hover:border-indigo-500 hover:bg-indigo-50 hover:scale-105'}`}>
                        {i === 0 ? '⬅️ ' : '➡️ '}{op}
                    </button>
                ))}
            </div>

            {feedback && (
                <div className={`text-center text-xl font-bold py-2 rounded-xl
                    ${feedback === 'ok' ? 'text-green-600 bg-green-50' : 'text-red-500 bg-red-50'}`}>
                    {feedback === 'ok' ? '🚀 ¡Camino correcto!' : `💥 Era ${bif.correcto}`}
                </div>
            )}
        </div>
    );
}
