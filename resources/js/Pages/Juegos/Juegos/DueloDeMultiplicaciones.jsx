import { useState, useEffect, useCallback } from 'react';
import axios from 'axios';

const DURACION = 60;

function generarMulti() {
    const a = Math.floor(Math.random() * 9) + 2;
    const b = Math.floor(Math.random() * 9) + 2;
    const correcto = a * b;
    const opts = new Set([correcto]);
    while (opts.size < 4) {
        const off = [-correcto + Math.max(4, correcto - 15), Math.floor(Math.random() * 20) - 10];
        opts.add(Math.max(4, correcto + off[Math.floor(Math.random() * off.length)]));
    }
    return { a, b, correcto, opciones: [...opts].sort(() => Math.random() - 0.5) };
}

export default function DueloDeMultiplicaciones({ alumno, juego }) {
    const [tiempo, setTiempo]       = useState(DURACION);
    const [multi, setMulti]         = useState(generarMulti);
    const [aciertos, setAciertos]   = useState(0);
    const [errores, setErrores]     = useState(0);
    const [streak, setStreak]       = useState(0);
    const [maxStreak, setMaxStreak] = useState(0);
    const [feedback, setFeedback]   = useState(null); // 'ok'|'error'
    const [terminado, setTerminado] = useState(false);
    const [empezado, setEmpezado]   = useState(false);
    const [inicio] = useState(Date.now());

    // Cuenta regresiva
    useEffect(() => {
        if (!empezado || terminado) return;
        const id = setInterval(() => {
            setTiempo(t => {
                if (t <= 1) { clearInterval(id); finalizar(); return 0; }
                return t - 1;
            });
        }, 1000);
        return () => clearInterval(id);
    }, [empezado, terminado]);

    const elegir = useCallback((op) => {
        if (!empezado || feedback || terminado) return;
        const ok = op === multi.correcto;
        setFeedback(ok ? 'ok' : 'error');
        if (ok) {
            setAciertos(a => a + 1);
            setStreak(s => { const ns = s + 1; setMaxStreak(m => Math.max(m, ns)); return ns; });
        } else {
            setErrores(e => e + 1);
            setStreak(0);
        }
        setTimeout(() => {
            setFeedback(null);
            setMulti(generarMulti());
        }, 350);
    }, [empezado, feedback, terminado, multi]);

    // Teclado numérico (1-4)
    useEffect(() => {
        const handler = (e) => {
            const n = parseInt(e.key);
            if (n >= 1 && n <= 4) elegir(multi.opciones[n - 1]);
        };
        window.addEventListener('keydown', handler);
        return () => window.removeEventListener('keydown', handler);
    }, [elegir, multi]);

    const finalizar = async () => {
        setTerminado(true);
        const seg = Math.floor((Date.now() - inicio) / 1000);
        await axios.post(route('juegos.progreso.store'), {
            alumno_id: alumno.id, juego_id: juego.id,
            puntaje: aciertos * 2, tiempo_segundos: seg,
            respuestas_correctas: aciertos, respuestas_totales: aciertos + errores,
        }).catch(() => {});
    };

    const tiempoColor = tiempo > 30 ? 'text-green-600' : tiempo > 15 ? 'text-yellow-500' : 'text-red-600';
    const pct = (tiempo / DURACION) * 100;

    if (!empezado) return (
        <div className="flex flex-col items-center gap-6 py-12 text-center">
            <div className="text-7xl">⚡</div>
            <h2 className="text-2xl font-extrabold text-gray-800">Duelo de Multiplicaciones</h2>
            <p className="text-gray-500 max-w-xs">Respondé la mayor cantidad de multiplicaciones en <strong>60 segundos</strong>. ¡Usá las teclas 1-4 para más velocidad!</p>
            <button onClick={() => setEmpezado(true)}
                className="bg-purple-600 hover:bg-purple-700 text-white px-10 py-4 rounded-2xl font-bold text-xl shadow-lg transition">
                ¡Empezar!
            </button>
        </div>
    );

    if (terminado) return (
        <div className="flex flex-col items-center gap-6 py-12 text-center">
            <div className="text-7xl">🏆</div>
            <h2 className="text-3xl font-extrabold text-gray-800">¡Tiempo!</h2>
            <div className="grid grid-cols-3 gap-3">
                <div className="bg-green-50 rounded-2xl px-4 py-4 text-center">
                    <p className="text-3xl font-black text-green-600">{aciertos}</p>
                    <p className="text-xs text-gray-400">aciertos</p>
                </div>
                <div className="bg-red-50 rounded-2xl px-4 py-4 text-center">
                    <p className="text-3xl font-black text-red-400">{errores}</p>
                    <p className="text-xs text-gray-400">errores</p>
                </div>
                <div className="bg-purple-50 rounded-2xl px-4 py-4 text-center">
                    <p className="text-3xl font-black text-purple-600">{maxStreak}</p>
                    <p className="text-xs text-gray-400">racha máx.</p>
                </div>
            </div>
            {aciertos >= 40 && <p className="text-yellow-500 font-bold">🏅 Insignia Mente Veloz desbloqueada!</p>}
            <button onClick={() => window.location.reload()}
                className="bg-purple-600 hover:bg-purple-700 text-white px-8 py-3 rounded-2xl font-bold text-lg shadow-lg transition">
                Revancha
            </button>
        </div>
    );

    return (
        <div className="flex flex-col gap-5">
            {/* HUD */}
            <div className="flex justify-between items-center bg-purple-50 rounded-2xl px-5 py-3">
                <div className="text-center">
                    <p className="text-2xl font-black text-green-600">{aciertos}</p>
                    <p className="text-xs text-gray-400">✅ aciertos</p>
                </div>
                <div className={`text-4xl font-black tabular-nums ${tiempoColor}`}>
                    {tiempo}s
                </div>
                <div className="text-center">
                    {streak >= 3 && <p className="text-xs text-orange-500 font-bold">🔥 x{streak}</p>}
                    <p className="text-2xl font-black text-red-400">{errores}</p>
                    <p className="text-xs text-gray-400">❌ errores</p>
                </div>
            </div>

            {/* Barra de tiempo */}
            <div className="bg-gray-100 rounded-full h-2 overflow-hidden">
                <div className={`h-full rounded-full transition-all duration-1000
                    ${tiempo > 30 ? 'bg-green-500' : tiempo > 15 ? 'bg-yellow-400' : 'bg-red-500'}`}
                    style={{ width: `${pct}%` }} />
            </div>

            {/* Pregunta */}
            <div className={`bg-white rounded-2xl py-8 text-center border-2 shadow-sm transition-all
                ${feedback === 'ok' ? 'border-green-400' : feedback === 'error' ? 'border-red-400' : 'border-gray-100'}`}>
                <p className="text-6xl font-black text-gray-800 font-mono tracking-wider">
                    {multi.a} × {multi.b}
                </p>
                {streak >= 3 && (
                    <p className="text-orange-500 text-sm mt-1 font-bold">🔥 ¡Racha de {streak}!</p>
                )}
            </div>

            {/* Opciones */}
            <div className="grid grid-cols-2 gap-3">
                {multi.opciones.map((op, i) => (
                    <button key={i} onClick={() => elegir(op)}
                        className={`py-5 rounded-2xl text-2xl font-bold border-2 transition-all
                            ${feedback && op === multi.correcto ? 'border-green-400 bg-green-50 text-green-700 scale-105' :
                              feedback === 'error' && op !== multi.correcto ? 'opacity-30 border-gray-100 bg-gray-50 text-gray-300' :
                              'border-gray-200 bg-white hover:border-purple-400 hover:bg-purple-50 hover:scale-105'}`}>
                        <span className="text-gray-300 text-sm mr-1">[{i + 1}]</span>{op}
                    </button>
                ))}
            </div>
        </div>
    );
}
