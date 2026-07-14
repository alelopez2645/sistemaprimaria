import { useState } from 'react';
import axios from 'axios';

const TOTAL_RONDAS = 10;

// Genera expresiones con jerarquía de operaciones
function generarExpresion() {
    const plantillas = [
        // (a + b) * c
        () => { const a=r(2,8), b=r(2,8), c=r(2,6); return { expr: `(${a} + ${b}) × ${c}`, correcto: (a+b)*c }; },
        // a + b * c
        () => { const a=r(1,9), b=r(2,8), c=r(2,6); return { expr: `${a} + ${b} × ${c}`, correcto: a+b*c }; },
        // a * b - c
        () => { const a=r(2,6), b=r(2,8), c=r(1,10); return { expr: `${a} × ${b} − ${c}`, correcto: a*b-c }; },
        // (a - b) * c + d
        () => { const a=r(5,12), b=r(1,4), c=r(2,5), d=r(1,10); return { expr: `(${a} − ${b}) × ${c} + ${d}`, correcto: (a-b)*c+d }; },
        // a * (b + c) - d
        () => { const a=r(2,5), b=r(2,6), c=r(2,6), d=r(1,8); return { expr: `${a} × (${b} + ${c}) − ${d}`, correcto: a*(b+c)-d }; },
        // a + b * c - d
        () => { const a=r(1,9), b=r(2,6), c=r(2,6), d=r(1,10); return { expr: `${a} + ${b} × ${c} − ${d}`, correcto: a+b*c-d }; },
    ];
    const fn = plantillas[Math.floor(Math.random() * plantillas.length)];
    return fn();
}

function r(min, max) { return Math.floor(Math.random() * (max - min + 1)) + min; }

function generarOpciones(correcto) {
    const set = new Set([correcto]);
    while (set.size < 4) {
        const off = [-4,-3,-2,2,3,4,5,-5][Math.floor(Math.random()*8)];
        const v = correcto + off;
        if (v >= 0) set.add(v);
    }
    return [...set].sort(() => Math.random() - 0.5);
}

// Pasos de resolución (hint)
function pasos(expr, correcto) {
    return [
        `1. Resolver paréntesis primero`,
        `2. Multiplicaciones y divisiones (de izquierda a derecha)`,
        `3. Sumas y restas (de izquierda a derecha)`,
        `Resultado: ${correcto}`,
    ];
}

export default function PlantaDeProcesos({ alumno, juego }) {
    const [ronda, setRonda]         = useState(1);
    const [exp, setExp]             = useState(generarExpresion);
    const [opciones, setOpciones]   = useState(() => { const e = generarExpresion(); return generarOpciones(e.correcto); });
    const [feedback, setFeedback]   = useState(null);
    const [correctas, setCorrectas] = useState(0);
    const [verPasos, setVerPasos]   = useState(false);
    const [terminado, setTerminado] = useState(false);
    const [inicio] = useState(Date.now());

    const elegir = (op) => {
        if (feedback) return;
        const ok = op === exp.correcto;
        setFeedback(ok ? 'ok' : 'error');
        if (ok) setCorrectas(c => c + 1);
        setVerPasos(false);
        setTimeout(() => {
            setFeedback(null);
            if (ronda >= TOTAL_RONDAS) finalizar(ok);
            else {
                const ne = generarExpresion();
                setExp(ne);
                setOpciones(generarOpciones(ne.correcto));
                setRonda(r => r + 1);
            }
        }, 1100);
    };

    const finalizar = async (ultimaOk) => {
        setTerminado(true);
        const c = correctas + (ultimaOk ? 1 : 0);
        const seg = Math.floor((Date.now() - inicio) / 1000);
        await axios.post(route('juegos.progreso.store'), {
            alumno_id: alumno.id, juego_id: juego.id,
            puntaje: c * 10, tiempo_segundos: seg,
            respuestas_correctas: c, respuestas_totales: TOTAL_RONDAS,
        }).catch(() => {});
    };

    if (terminado) return (
        <div className="flex flex-col items-center gap-6 py-12 text-center">
            <div className="text-7xl">🏭</div>
            <h2 className="text-3xl font-extrabold text-gray-800">¡Planta apagada!</h2>
            <div className="bg-cyan-50 rounded-2xl px-10 py-6">
                <p className="text-5xl font-black text-cyan-600">{correctas}/{TOTAL_RONDAS}</p>
                <p className="text-gray-500 mt-1">procesos exitosos</p>
            </div>
            <button onClick={() => window.location.reload()} className="bg-cyan-600 hover:bg-cyan-700 text-white px-8 py-3 rounded-2xl font-bold shadow-lg transition">
                Reiniciar planta
            </button>
        </div>
    );

    return (
        <div className="flex flex-col gap-5">
            <div className="flex justify-between bg-cyan-50 rounded-2xl px-5 py-3">
                <span className="text-sm text-cyan-700 font-medium">Proceso {ronda}/{TOTAL_RONDAS}</span>
                <span className="text-sm text-green-700 font-medium">✅ {correctas} correctos</span>
            </div>

            {/* Cinta transportadora visual */}
            <div className="bg-gradient-to-r from-gray-700 to-gray-800 rounded-2xl p-5 shadow-inner">
                <div className="flex items-center gap-3 mb-3">
                    <span className="text-2xl">⚙️</span>
                    <span className="text-xs text-gray-400 font-mono uppercase tracking-widest">Proceso #{ronda}</span>
                    <span className="text-2xl">⚙️</span>
                </div>
                <div className={`bg-white rounded-xl py-5 px-4 text-center border-2 transition
                    ${feedback === 'ok' ? 'border-green-400' : feedback === 'error' ? 'border-red-400' : 'border-transparent'}`}>
                    <p className="text-3xl font-black text-gray-800 font-mono tracking-wide">{exp.expr} = ?</p>
                </div>
            </div>

            {/* Hint jerarquía */}
            <button onClick={() => setVerPasos(v => !v)}
                className="text-sm text-cyan-600 underline text-center">
                {verPasos ? '▲ Ocultar ayuda' : '▼ Ver jerarquía de operaciones'}
            </button>

            {verPasos && (
                <div className="bg-cyan-50 rounded-2xl p-4 text-sm text-gray-600 space-y-1">
                    {pasos(exp.expr, exp.correcto).map((p, i) => (
                        <p key={i} className={i === 3 ? 'font-bold text-cyan-700' : ''}>{p}</p>
                    ))}
                </div>
            )}

            <div className="grid grid-cols-2 gap-3">
                {opciones.map((op, i) => (
                    <button key={i} onClick={() => elegir(op)}
                        className={`py-5 rounded-2xl text-2xl font-bold border-2 transition-all
                            ${feedback && op === exp.correcto ? 'border-green-400 bg-green-50 text-green-700 scale-105' :
                              feedback === 'error' && op !== exp.correcto ? 'opacity-30 border-gray-100' :
                              'border-gray-200 bg-white hover:border-cyan-400 hover:bg-cyan-50 hover:scale-105'}`}>
                        {op}
                    </button>
                ))}
            </div>

            {feedback && (
                <div className={`text-center text-xl font-bold py-2 rounded-xl
                    ${feedback === 'ok' ? 'text-green-600 bg-green-50' : 'text-red-500 bg-red-50'}`}>
                    {feedback === 'ok' ? '✅ ¡Proceso aprobado!' : `❌ El resultado era ${exp.correcto}`}
                </div>
            )}
        </div>
    );
}
