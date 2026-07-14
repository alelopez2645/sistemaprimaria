import { useState, useEffect, useCallback } from 'react';
import axios from 'axios';

// Genera una secuencia con N huecos
function generarSecuencia() {
    const inicio = Math.floor(Math.random() * 80) + 1; // 1-80
    const paso   = [1, 2, 5, 10][Math.floor(Math.random() * 4)];
    const nums   = Array.from({ length: 6 }, (_, i) => inicio + i * paso);
    // Elegir 2 posiciones al azar para ocultar
    const ocultas = new Set();
    while (ocultas.size < 2) ocultas.add(Math.floor(Math.random() * 6));
    return { nums, ocultas: [...ocultas], paso };
}

const TIEMPO_BASE = 60; // segundos
const PUNTOS_ACIERTO = 10;
const PENALIDAD = 3;

export default function CarreraNumerica({ alumno, juego }) {
    const [seq, setSeq]           = useState(() => generarSecuencia());
    const [respuestas, setResp]   = useState({});
    const [tiempo, setTiempo]     = useState(TIEMPO_BASE);
    const [puntaje, setPuntaje]   = useState(0);
    const [rondas, setRondas]     = useState(0);
    const [feedback, setFeedback] = useState(null); // 'ok' | 'error'
    const [terminado, setTerminado] = useState(false);
    const [inicio]  = useState(Date.now());

    // Cuenta regresiva
    useEffect(() => {
        if (terminado) return;
        const id = setInterval(() => {
            setTiempo(t => {
                if (t <= 1) { clearInterval(id); terminarJuego(); return 0; }
                return t - 1;
            });
        }, 1000);
        return () => clearInterval(id);
    }, [terminado]);

    const terminarJuego = useCallback(async () => {
        setTerminado(true);
        const seg = Math.floor((Date.now() - inicio) / 1000);
        await axios.post(route('juegos.progreso.store'), {
            alumno_id: alumno.id, juego_id: juego.id,
            puntaje, tiempo_segundos: seg,
            respuestas_correctas: Math.floor(puntaje / PUNTOS_ACIERTO),
            respuestas_totales: rondas * 2,
        }).catch(() => {});
    }, [puntaje, rondas]);

    const verificar = () => {
        let ok = true;
        for (const pos of seq.ocultas) {
            if (parseInt(respuestas[pos]) !== seq.nums[pos]) { ok = false; break; }
        }
        setFeedback(ok ? 'ok' : 'error');
        if (ok) {
            const bonus = Math.floor(tiempo / 10); // bonus por tiempo restante
            setPuntaje(p => p + PUNTOS_ACIERTO + bonus);
            setTiempo(t => Math.min(t + 2, TIEMPO_BASE));
        } else {
            setTiempo(t => Math.max(t - PENALIDAD, 0));
        }
        setRondas(r => r + 1);
        setTimeout(() => {
            setSeq(generarSecuencia());
            setResp({});
            setFeedback(null);
        }, 900);
    };

    const tiempoColor = tiempo > 30 ? 'text-green-600' : tiempo > 15 ? 'text-yellow-500' : 'text-red-600';

    if (terminado) return (
        <div className="flex flex-col items-center justify-center gap-6 py-16 text-center">
            <div className="text-7xl animate-bounce">🏁</div>
            <h2 className="text-3xl font-extrabold text-gray-800">¡Se acabó el tiempo!</h2>
            <div className="bg-indigo-50 rounded-2xl px-10 py-6 shadow-inner">
                <p className="text-5xl font-black text-indigo-700">{puntaje}</p>
                <p className="text-gray-500 mt-1">puntos en {rondas} rondas</p>
            </div>
            <button onClick={() => window.location.reload()}
                className="bg-indigo-600 hover:bg-indigo-700 text-white px-8 py-3 rounded-2xl font-bold text-lg shadow-lg transition">
                Jugar de nuevo
            </button>
        </div>
    );

    return (
        <div className="flex flex-col gap-6">
            {/* HUD */}
            <div className="flex justify-between items-center bg-gray-50 rounded-2xl px-6 py-3 shadow-sm">
                <div className="flex items-center gap-2">
                    <span className="text-2xl">⭐</span>
                    <span className="text-2xl font-black text-indigo-700">{puntaje}</span>
                </div>
                <div className={`text-3xl font-black tabular-nums ${tiempoColor}`}>
                    ⏱ {tiempo}s
                </div>
                <div className="text-sm text-gray-400">Ronda {rondas + 1}</div>
            </div>

            {/* Cinta numérica */}
            <div className="bg-gradient-to-br from-sky-50 to-indigo-50 rounded-2xl p-8 shadow-inner">
                <p className="text-center text-gray-500 text-sm mb-6 font-medium">
                    Completá los números que faltan en la secuencia
                </p>
                <div className="flex flex-wrap gap-3 justify-center items-center">
                    {seq.nums.map((n, i) => {
                        const esHueco = seq.ocultas.includes(i);
                        return (
                            <div key={i} className="flex flex-col items-center gap-1">
                                {esHueco ? (
                                    <input
                                        type="number"
                                        value={respuestas[i] ?? ''}
                                        onChange={e => setResp(r => ({ ...r, [i]: e.target.value }))}
                                        className={`w-16 h-16 text-center text-2xl font-bold rounded-xl border-2 outline-none transition
                                            ${feedback === 'ok' ? 'border-green-400 bg-green-50' :
                                              feedback === 'error' ? 'border-red-400 bg-red-50' :
                                              'border-indigo-300 bg-white focus:border-indigo-500'}`}
                                    />
                                ) : (
                                    <div className="w-16 h-16 bg-white rounded-xl border-2 border-gray-200 flex items-center justify-center text-2xl font-bold text-gray-700 shadow-sm">
                                        {n}
                                    </div>
                                )}
                                <span className="text-xs text-gray-300">{i + 1}</span>
                            </div>
                        );
                    })}
                </div>

                {feedback && (
                    <div className={`mt-4 text-center text-xl font-bold ${feedback === 'ok' ? 'text-green-600' : 'text-red-500'}`}>
                        {feedback === 'ok' ? '✅ ¡Correcto! +' + PUNTOS_ACIERTO : '❌ Incorrecto -' + PENALIDAD + 's'}
                    </div>
                )}
            </div>

            <button
                onClick={verificar}
                disabled={seq.ocultas.some(i => !respuestas[i])}
                className="bg-indigo-600 hover:bg-indigo-700 disabled:opacity-40 disabled:cursor-not-allowed text-white py-4 rounded-2xl font-bold text-xl shadow-lg transition">
                ✔ Verificar
            </button>
        </div>
    );
}
