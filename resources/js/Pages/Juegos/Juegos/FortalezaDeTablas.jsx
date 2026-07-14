import { useState, useEffect, useRef } from 'react';
import axios from 'axios';

const VIDAS_INICIALES = 3;
const VELOCIDAD_INICIAL = 5000; // ms para llegar a la fortaleza
const ACELERACION = 100; // ms menos por ronda

function generarMonstruo(ronda) {
    const a = Math.floor(Math.random() * 9) + 2; // 2-10
    const b = Math.floor(Math.random() * 9) + 2;
    return { a, b, resultado: a * b, id: Math.random() };
}

function generarOpciones(correcto) {
    const set = new Set([correcto]);
    while (set.size < 4) {
        const off = Math.floor(Math.random() * 20) - 10;
        if (off !== 0) set.add(Math.max(1, correcto + off));
    }
    return [...set].sort(() => Math.random() - 0.5);
}

export default function FortalezaDeTablas({ alumno, juego }) {
    const [vidas, setVidas]         = useState(VIDAS_INICIALES);
    const [ronda, setRonda]         = useState(0);
    const [monstruo, setMonstruo]   = useState(() => generarMonstruo(0));
    const [opciones, setOpciones]   = useState(() => generarOpciones(generarMonstruo(0).resultado));
    const [progreso, setProgreso]   = useState(0); // 0-100% avance del monstruo
    const [feedback, setFeedback]   = useState(null);
    const [correctas, setCorrectas] = useState(0);
    const [terminado, setTerminado] = useState(false);
    const [detenido, setDetenido]   = useState(false);
    const [inicio] = useState(Date.now());
    const intervaloRef = useRef(null);

    const velocidad = Math.max(1500, VELOCIDAD_INICIAL - ronda * ACELERACION);
    const paso = 100 / (velocidad / 100);

    // Avance del monstruo
    useEffect(() => {
        if (terminado || detenido) return;
        setProgreso(0);
        intervaloRef.current = setInterval(() => {
            setProgreso(p => {
                if (p >= 100) {
                    clearInterval(intervaloRef.current);
                    // Monstruo llegó: pierde vida
                    setVidas(v => {
                        const nv = v - 1;
                        if (nv <= 0) { setTimeout(() => finalizar(), 300); }
                        return nv;
                    });
                    setDetenido(true);
                    setTimeout(() => {
                        setDetenido(false);
                        avanzar(false);
                    }, 800);
                    return 100;
                }
                return p + paso;
            });
        }, 100);
        return () => clearInterval(intervaloRef.current);
    }, [ronda, terminado]);

    const avanzar = (ok) => {
        const nm = generarMonstruo(ronda + 1);
        setMonstruo(nm);
        setOpciones(generarOpciones(nm.resultado));
        setRonda(r => r + 1);
        setProgreso(0);
        setFeedback(null);
    };

    const elegir = (opcion) => {
        if (feedback || terminado) return;
        clearInterval(intervaloRef.current);
        const ok = opcion === monstruo.resultado;
        setFeedback(ok ? 'ok' : 'error');
        if (ok) setCorrectas(c => c + 1);
        else {
            setVidas(v => {
                const nv = v - 1;
                if (nv <= 0) { setTimeout(() => finalizar(), 600); }
                return nv;
            });
        }
        setDetenido(true);
        setTimeout(() => {
            setDetenido(false);
            avanzar(ok);
        }, 700);
    };

    const finalizar = async () => {
        setTerminado(true);
        const seg = Math.floor((Date.now() - inicio) / 1000);
        await axios.post(route('juegos.progreso.store'), {
            alumno_id: alumno.id, juego_id: juego.id,
            puntaje: correctas * 10, tiempo_segundos: seg,
            respuestas_correctas: correctas, respuestas_totales: ronda,
        }).catch(() => {});
    };

    if (terminado) return (
        <div className="flex flex-col items-center gap-6 py-12 text-center">
            <div className="text-7xl">🏰</div>
            <h2 className="text-3xl font-extrabold text-gray-800">¡La fortaleza cayó!</h2>
            <div className="flex gap-4">
                <div className="bg-indigo-50 rounded-2xl px-8 py-4">
                    <p className="text-4xl font-black text-indigo-600">{correctas}</p>
                    <p className="text-sm text-gray-500">monstruos derrotados</p>
                </div>
                <div className="bg-purple-50 rounded-2xl px-8 py-4">
                    <p className="text-4xl font-black text-purple-600">{ronda}</p>
                    <p className="text-sm text-gray-500">oleadas</p>
                </div>
            </div>
            <button onClick={() => window.location.reload()}
                className="bg-indigo-600 hover:bg-indigo-700 text-white px-8 py-3 rounded-2xl font-bold text-lg shadow-lg transition">
                Defender de nuevo
            </button>
        </div>
    );

    // Color del monstruo según avance
    const dangerColor = progreso > 70 ? 'text-red-600' : progreso > 40 ? 'text-orange-500' : 'text-green-600';

    return (
        <div className="flex flex-col gap-5">
            {/* HUD */}
            <div className="flex justify-between items-center bg-indigo-50 rounded-2xl px-5 py-3">
                <div className="flex gap-1">
                    {Array.from({ length: VIDAS_INICIALES }).map((_, i) => (
                        <span key={i} className={`text-xl ${i < vidas ? '❤️' : '🖤'}`} />
                    ))}
                </div>
                <span className="text-xl font-black text-indigo-700">{correctas} derrotados</span>
                <span className="text-sm text-gray-400">Oleada {ronda + 1}</span>
            </div>

            {/* Campo de batalla */}
            <div className="bg-gradient-to-r from-gray-800 to-gray-700 rounded-2xl p-4 relative overflow-hidden">
                {/* Fortaleza */}
                <div className="flex justify-end mb-1">
                    <span className="text-4xl">🏰</span>
                </div>
                {/* Barra de avance */}
                <div className="bg-gray-600 rounded-full h-8 overflow-hidden relative">
                    <div className="h-full bg-gradient-to-r from-green-400 to-red-500 rounded-full transition-all"
                        style={{ width: `${progreso}%` }} />
                    {/* Monstruo emoji sobre la barra */}
                    <div className={`absolute top-1/2 -translate-y-1/2 text-xl transition-all duration-100 ${dangerColor}`}
                        style={{ left: `${Math.min(progreso, 90)}%` }}>
                        👾
                    </div>
                </div>
                <div className="flex justify-start mt-1">
                    <span className="text-xs text-gray-400">← avanza →</span>
                </div>
            </div>

            {/* Pregunta */}
            <div className="bg-white border-2 border-gray-100 rounded-2xl py-5 text-center shadow-sm">
                <p className="text-gray-400 text-sm mb-1">¡Derrotá al monstruo!</p>
                <p className="text-5xl font-black text-gray-800 font-mono">
                    {monstruo.a} × {monstruo.b} = ?
                </p>
            </div>

            {/* Opciones */}
            <div className="grid grid-cols-2 gap-3">
                {opciones.map((op, i) => (
                    <button key={i} onClick={() => elegir(op)} disabled={!!feedback}
                        className={`py-4 rounded-2xl text-2xl font-bold border-2 transition
                            ${feedback && op === monstruo.resultado ? 'border-green-400 bg-green-50 text-green-700' :
                              feedback ? 'opacity-40 border-gray-100 bg-gray-50 text-gray-400' :
                              'border-gray-200 bg-white hover:border-indigo-400 hover:bg-indigo-50 hover:text-indigo-700'}`}>
                        {op}
                    </button>
                ))}
            </div>

            {feedback && (
                <div className={`text-center text-xl font-bold py-2 rounded-xl
                    ${feedback === 'ok' ? 'text-green-600 bg-green-50' : 'text-red-500 bg-red-50'}`}>
                    {feedback === 'ok' ? '✅ ¡Monstruo derrotado!' : `❌ Era ${monstruo.resultado}`}
                </div>
            )}
        </div>
    );
}
