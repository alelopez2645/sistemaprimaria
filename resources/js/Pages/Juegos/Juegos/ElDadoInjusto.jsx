import { useState, useEffect } from 'react';
import axios from 'axios';

// El dado "injusto": algunos números tienen mayor probabilidad
const PESOS_DADO = [0.05, 0.05, 0.10, 0.20, 0.25, 0.35]; // cara 1 a 6

function tirarDado() {
    const rand = Math.random();
    let acum = 0;
    for (let i = 0; i < PESOS_DADO.length; i++) {
        acum += PESOS_DADO[i];
        if (rand < acum) return i + 1; // 1-6
    }
    return 6;
}

const TOTAL_EXPERIMENTOS = 5;

// Preguntas sobre probabilidad teórica y experimental
function generarPregunta(historial) {
    const tipos = ['mas_frecuente', 'menos_frecuente', 'porcentaje', 'predecir'];
    const tipo  = tipos[Math.floor(Math.random() * tipos.length)];

    if (historial.length < 10) {
        // Primero tiramos el dado varias veces
        return null;
    }

    const conteos = [1,2,3,4,5,6].map(n => ({ n, count: historial.filter(x => x === n).length }));

    if (tipo === 'mas_frecuente') {
        const max = Math.max(...conteos.map(c => c.count));
        const correcto = conteos.filter(c => c.count === max).map(c => c.n).sort()[0];
        return {
            tipo, enunciado: '¿Qué número salió MÁS veces?',
            correcto, opciones: [1,2,3,4,5,6].sort(() => Math.random() - 0.5).slice(0, 4).concat(correcto).filter((v,i,a)=>a.indexOf(v)===i).slice(0,4),
        };
    }
    if (tipo === 'menos_frecuente') {
        const min = Math.min(...conteos.map(c => c.count));
        const correcto = conteos.filter(c => c.count === min).map(c => c.n).sort()[0];
        return {
            tipo, enunciado: '¿Qué número salió MENOS veces?',
            correcto, opciones: [1,2,3,4,5,6].sort(() => Math.random() - 0.5).slice(0, 4).concat(correcto).filter((v,i,a)=>a.indexOf(v)===i).slice(0,4),
        };
    }
    if (tipo === 'porcentaje') {
        const cara = [4, 5, 6][Math.floor(Math.random() * 3)];
        const cnt  = historial.filter(x => x === cara).length;
        const pct  = Math.round((cnt / historial.length) * 100);
        const opciones = [pct, Math.max(0,pct-15), pct+10, Math.max(0,pct-5)].filter((v,i,a)=>a.indexOf(v)===i && v >= 0 && v <= 100).slice(0,4);
        return {
            tipo, enunciado: `¿Qué porcentaje de las tiradas salió el ${cara}?`,
            correcto: pct, opciones: opciones.sort(() => Math.random() - 0.5),
        };
    }
    // predecir: ¿cuál tiene más probabilidad según lo observado?
    const correcto = 6; // el más probable según pesos
    return {
        tipo, enunciado: 'Según tus experimentos, ¿cuál número tiene MÁS probabilidad de salir en el próximo tiro?',
        correcto, opciones: [2, 4, 5, 6].sort(() => Math.random() - 0.5),
    };
}

const CARAS_DADO = ['⚀','⚁','⚂','⚃','⚄','⚅'];

export default function ElDadoInjusto({ alumno, juego }) {
    const [historial, setHistorial]   = useState([]);
    const [ultima, setUltima]         = useState(null);
    const [girando, setGirando]       = useState(false);
    const [pregunta, setPregunta]     = useState(null);
    const [pregIdx, setPregIdx]       = useState(0);
    const [feedback, setFeedback]     = useState(null);
    const [aciertos, setAciertos]     = useState(0);
    const [terminado, setTerminado]   = useState(false);
    const [fase, setFase]             = useState('experimentar'); // 'experimentar' | 'preguntas'
    const [inicio] = useState(Date.now());

    const tirar = () => {
        if (girando) return;
        setGirando(true);
        setUltima(null);
        // Animación de tirada
        let pasos = 0;
        const id = setInterval(() => {
            setUltima(Math.floor(Math.random() * 6) + 1);
            pasos++;
            if (pasos >= 8) {
                clearInterval(id);
                const resultado = tirarDado();
                setUltima(resultado);
                setHistorial(h => [...h, resultado]);
                setGirando(false);
            }
        }, 100);
    };

    const pasarAPreguntas = () => {
        const p = generarPregunta(historial);
        setPregunta(p);
        setFase('preguntas');
    };

    const elegir = (op) => {
        if (feedback) return;
        const ok = op === pregunta.correcto;
        setFeedback(ok ? 'ok' : 'error');
        if (ok) setAciertos(a => a + 1);
        setTimeout(() => {
            setFeedback(null);
            const siguientePregIdx = pregIdx + 1;
            if (siguientePregIdx >= TOTAL_EXPERIMENTOS) { finalizar(ok); return; }
            setPregIdx(siguientePregIdx);
            setPregunta(generarPregunta(historial));
        }, 1000);
    };

    const finalizar = async (ultimaOk) => {
        setTerminado(true);
        const c = aciertos + (ultimaOk ? 1 : 0);
        const seg = Math.floor((Date.now() - inicio) / 1000);
        await axios.post(route('juegos.progreso.store'), {
            alumno_id: alumno.id, juego_id: juego.id,
            puntaje: c * 20, tiempo_segundos: seg,
            respuestas_correctas: c, respuestas_totales: TOTAL_EXPERIMENTOS,
        }).catch(() => {});
    };

    // Histograma simple
    const conteos = [1,2,3,4,5,6].map(n => ({ n, count: historial.filter(x => x === n).length }));
    const maxCount = Math.max(...conteos.map(c => c.count), 1);

    if (terminado) return (
        <div className="flex flex-col items-center gap-6 py-12 text-center">
            <div className="text-7xl">🎲</div>
            <h2 className="text-3xl font-extrabold text-gray-800">¡Experimento concluido!</h2>
            <p className="text-gray-500 text-sm max-w-xs">El dado estaba cargado: el 6 tenía 35% de probabilidad. ¿Lo detectaste?</p>
            <div className="bg-emerald-50 rounded-2xl px-10 py-6">
                <p className="text-5xl font-black text-emerald-600">{aciertos}/{TOTAL_EXPERIMENTOS}</p>
                <p className="text-gray-500 mt-1">respuestas correctas</p>
            </div>
            <button onClick={() => window.location.reload()} className="bg-emerald-600 hover:bg-emerald-700 text-white px-8 py-3 rounded-2xl font-bold shadow-lg transition">
                Nuevo experimento
            </button>
        </div>
    );

    return (
        <div className="flex flex-col gap-5">
            {/* Dado */}
            <div className="bg-gradient-to-br from-gray-800 to-gray-900 rounded-2xl p-6 text-center shadow-inner">
                <p className="text-gray-400 text-xs mb-3 uppercase tracking-widest">El Dado Injusto 🎲</p>
                <div className={`text-8xl transition-all duration-100 ${girando ? 'animate-spin' : ''}`}>
                    {ultima ? CARAS_DADO[ultima - 1] : '🎲'}
                </div>
                {ultima && !girando && (
                    <p className="text-white font-bold mt-2">Cayó el <span className="text-yellow-400 text-xl">{ultima}</span></p>
                )}
                <p className="text-gray-500 text-xs mt-1">{historial.length} tiradas realizadas</p>
            </div>

            {fase === 'experimentar' && (
                <>
                    {/* Histograma */}
                    {historial.length > 0 && (
                        <div className="bg-white rounded-2xl p-4 border border-gray-100 shadow-sm">
                            <p className="text-xs text-gray-400 mb-2 text-center">Frecuencia de cada cara</p>
                            <div className="flex items-end gap-2 justify-center h-20">
                                {conteos.map(({ n, count }) => (
                                    <div key={n} className="flex flex-col items-center gap-1 flex-1">
                                        <span className="text-xs font-bold text-gray-600">{count}</span>
                                        <div className="w-full rounded-t-md bg-indigo-400 transition-all duration-300"
                                            style={{ height: `${(count / maxCount) * 60}px` }} />
                                        <span className="text-xs text-gray-500">{n}</span>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                    <button onClick={tirar} disabled={girando}
                        className="bg-gray-800 hover:bg-gray-700 disabled:opacity-40 text-white py-4 rounded-2xl font-bold text-xl shadow-lg transition">
                        🎲 Tirar el dado
                    </button>

                    {historial.length >= 15 && (
                        <button onClick={pasarAPreguntas}
                            className="bg-indigo-600 hover:bg-indigo-700 text-white py-3 rounded-2xl font-bold shadow-lg transition">
                            ✅ Analizar resultados →
                        </button>
                    )}

                    {historial.length < 15 && historial.length > 0 && (
                        <p className="text-center text-gray-400 text-sm">
                            Tirá {15 - historial.length} vez más para poder analizar...
                        </p>
                    )}
                </>
            )}

            {fase === 'preguntas' && pregunta && (
                <>
                    <div className="bg-white border-2 border-indigo-100 rounded-2xl p-5 shadow-sm">
                        <p className="text-xs text-indigo-400 mb-1 font-medium">Pregunta {pregIdx + 1}/{TOTAL_EXPERIMENTOS}</p>
                        <p className="text-lg font-semibold text-gray-800">{pregunta.enunciado}</p>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                        {pregunta.opciones.map((op, i) => (
                            <button key={i} onClick={() => elegir(op)}
                                className={`py-5 rounded-2xl text-xl font-bold border-2 transition-all
                                    ${feedback && op === pregunta.correcto ? 'border-green-400 bg-green-50 text-green-700 scale-105' :
                                      feedback === 'error' && op !== pregunta.correcto ? 'opacity-30 border-gray-100' :
                                      'border-gray-200 bg-white hover:border-indigo-400 hover:bg-indigo-50 hover:scale-105'}`}>
                                {typeof op === 'number' && op > 10 ? `${op}%` : op}
                            </button>
                        ))}
                    </div>

                    {feedback && (
                        <div className={`text-center text-xl font-bold py-2 rounded-xl
                            ${feedback === 'ok' ? 'text-green-600 bg-green-50' : 'text-red-500 bg-red-50'}`}>
                            {feedback === 'ok' ? '✅ ¡Buen análisis!' : `❌ Era ${pregunta.correcto}`}
                        </div>
                    )}
                </>
            )}
        </div>
    );
}
