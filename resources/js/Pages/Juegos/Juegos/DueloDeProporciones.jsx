import { useState, useEffect } from 'react';
import axios from 'axios';

const DURACION = 60;

function generarPregunta() {
    const tipo = Math.random() > 0.5 ? 'regla3' : 'porcentaje';

    if (tipo === 'regla3') {
        // a/b = c/x → x = b*c/a
        const a = [2, 3, 4, 5, 6][Math.floor(Math.random() * 5)];
        const b = [4, 6, 8, 10, 12, 15][Math.floor(Math.random() * 6)];
        const c = a * [2, 3, 4][Math.floor(Math.random() * 3)];
        const x = (b * c) / a;
        return {
            tipo,
            enunciado: `Si ${a} productos cuestan $${b}, ¿cuánto cuestan ${c} productos?`,
            correcto: x,
            unidad: '$'
        };
    } else {
        // porcentaje de un número
        const pct  = [10, 20, 25, 30, 50, 75][Math.floor(Math.random() * 6)];
        const base = [80, 100, 120, 200, 250, 400][Math.floor(Math.random() * 6)];
        const res  = (pct * base) / 100;
        return {
            tipo,
            enunciado: `¿Cuánto es el ${pct}% de ${base}?`,
            correcto: res,
            unidad: ''
        };
    }
}

function generarOpciones(correcto) {
    const set = new Set([correcto]);
    while (set.size < 4) {
        const off = [-20, -10, 10, 20, 15, -15][Math.floor(Math.random() * 6)];
        const v = correcto + off;
        if (v > 0) set.add(v);
    }
    return [...set].sort(() => Math.random() - 0.5);
}

export default function DueloDeProporciones({ alumno, juego }) {
    const [tiempo, setTiempo]     = useState(DURACION);
    const [pregunta, setPregunta] = useState(generarPregunta);
    const [opciones, setOpciones] = useState(() => { const p = generarPregunta(); return generarOpciones(p.correcto); });
    const [aciertos, setAciertos] = useState(0);
    const [errores, setErrores]   = useState(0);
    const [feedback, setFeedback] = useState(null);
    const [terminado, setTerminado] = useState(false);
    const [inicio] = useState(Date.now());

    useEffect(() => {
        if (terminado) return;
        const id = setInterval(() => setTiempo(t => { if (t <= 1) { clearInterval(id); finalizar(); return 0; } return t - 1; }), 1000);
        return () => clearInterval(id);
    }, [terminado]);

    useEffect(() => {
        setOpciones(generarOpciones(pregunta.correcto));
    }, [pregunta]);

    const elegir = (op) => {
        if (feedback || terminado) return;
        const ok = op === pregunta.correcto;
        setFeedback(ok ? 'ok' : 'error');
        ok ? setAciertos(a => a + 1) : setErrores(e => e + 1);
        setTimeout(() => { setFeedback(null); setPregunta(generarPregunta()); }, 700);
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
            <div className="text-7xl">⚖️</div>
            <h2 className="text-3xl font-extrabold text-gray-800">¡Duelo terminado!</h2>
            <div className="flex gap-4">
                <div className="bg-violet-50 rounded-2xl px-8 py-4">
                    <p className="text-4xl font-black text-violet-600">{aciertos}</p>
                    <p className="text-xs text-gray-500">aciertos</p>
                </div>
                <div className="bg-red-50 rounded-2xl px-8 py-4">
                    <p className="text-4xl font-black text-red-400">{errores}</p>
                    <p className="text-xs text-gray-500">errores</p>
                </div>
            </div>
            <button onClick={() => window.location.reload()} className="bg-violet-600 hover:bg-violet-700 text-white px-8 py-3 rounded-2xl font-bold shadow-lg transition">
                Revancha
            </button>
        </div>
    );

    return (
        <div className="flex flex-col gap-5">
            <div className="flex justify-between items-center bg-violet-50 rounded-2xl px-5 py-3">
                <span className="font-bold text-violet-700">✅ {aciertos}</span>
                <span className={`text-3xl font-black tabular-nums ${tiempoColor}`}>{tiempo}s</span>
                <span className="font-bold text-red-400">❌ {errores}</span>
            </div>

            <div className={`bg-white border-2 rounded-2xl py-7 px-4 text-center shadow-sm transition
                ${feedback === 'ok' ? 'border-green-400' : feedback === 'error' ? 'border-red-400' : 'border-violet-100'}`}>
                <span className={`text-xs font-bold uppercase tracking-widest px-2 py-1 rounded-full mb-3 inline-block
                    ${pregunta.tipo === 'regla3' ? 'bg-blue-100 text-blue-700' : 'bg-orange-100 text-orange-700'}`}>
                    {pregunta.tipo === 'regla3' ? '📐 Regla de 3' : '💯 Porcentaje'}
                </span>
                <p className="text-lg font-semibold text-gray-800 mt-2 leading-snug">{pregunta.enunciado}</p>
            </div>

            <div className="grid grid-cols-2 gap-3">
                {opciones.map((op, i) => (
                    <button key={i} onClick={() => elegir(op)}
                        className={`py-5 rounded-2xl text-xl font-bold border-2 transition-all
                            ${feedback && op === pregunta.correcto ? 'border-green-400 bg-green-50 text-green-700 scale-105' :
                              feedback === 'error' && op !== pregunta.correcto ? 'opacity-30 border-gray-100' :
                              'border-gray-200 bg-white hover:border-violet-400 hover:bg-violet-50 hover:scale-105'}`}>
                        {pregunta.unidad}{op}
                    </button>
                ))}
            </div>

            {feedback && (
                <div className={`text-center text-xl font-bold py-2 rounded-xl
                    ${feedback === 'ok' ? 'text-green-600 bg-green-50' : 'text-red-500 bg-red-50'}`}>
                    {feedback === 'ok' ? '✅ ¡Correcto!' : `❌ Era ${pregunta.unidad}${pregunta.correcto}`}
                </div>
            )}
        </div>
    );
}
