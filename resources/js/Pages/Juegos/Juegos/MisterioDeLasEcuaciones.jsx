import { useState } from 'react';
import axios from 'axios';

const TOTAL_CASOS = 10;

function r(min, max) { return Math.floor(Math.random() * (max - min + 1)) + min; }

// Genera ecuación de 1° grado ax + b = c
function generarEcuacion() {
    const a = r(1, 6);
    const x = r(-10, 10); // la incógnita real
    const b = r(-15, 15);
    const c = a * x + b;

    // Enunciado narrativo
    const nombres   = ['El sospechoso', 'La testigo', 'El detective', 'La víctima', 'El alcalde'];
    const objetos   = ['monedas', 'cartas', 'llaves', 'documentos', 'pistas'];
    const nombre    = nombres[Math.floor(Math.random() * nombres.length)];
    const objeto    = objetos[Math.floor(Math.random() * objetos.length)];

    let enunciado;
    if (b >= 0) {
        enunciado = `${nombre} tiene ${a} veces cierta cantidad de ${objeto} más ${b}. En total tiene ${c}. ¿Cuántos ${objeto} son la cantidad desconocida?`;
    } else {
        enunciado = `${nombre} tiene ${a} veces cierta cantidad de ${objeto}, pero perdió ${Math.abs(b)}. En total tiene ${c}. ¿Cuál era la cantidad desconocida?`;
    }

    return { a, b, c, x, enunciado, ecuacion: `${a}x ${b >= 0 ? '+' : '−'} ${Math.abs(b)} = ${c}` };
}

function generarOpciones(x) {
    const set = new Set([x]);
    while (set.size < 4) {
        const off = [-3,-2,-1,1,2,3][Math.floor(Math.random() * 6)];
        set.add(x + off);
    }
    return [...set].sort(() => Math.random() - 0.5);
}

// Pasos de resolución
function pasosResolucion({ a, b, c, x }) {
    return [
        `Ecuación: ${a}x ${b >= 0 ? '+' : '−'} ${Math.abs(b)} = ${c}`,
        `Paso 1: Despejamos → ${a}x = ${c} ${b >= 0 ? '−' : '+'} ${Math.abs(b)} = ${c - b}`,
        `Paso 2: x = ${c - b} ÷ ${a} = ${x}`,
        `✅ x = ${x}`,
    ];
}

export default function MisterioDeLasEcuaciones({ alumno, juego }) {
    const [caso, setCaso]           = useState(1);
    const [ec, setEc]               = useState(generarEcuacion);
    const [opciones, setOpciones]   = useState(() => { const e = generarEcuacion(); return generarOpciones(e.x); });
    const [feedback, setFeedback]   = useState(null);
    const [correctas, setCorrectas] = useState(0);
    const [verPasos, setVerPasos]   = useState(false);
    const [terminado, setTerminado] = useState(false);
    const [input, setInput]         = useState(''); // modo libre
    const [modoLibre, setModoLibre] = useState(false);
    const [inicio] = useState(Date.now());

    const elegir = (op) => {
        if (feedback) return;
        const ok = op === ec.x;
        resolver(ok);
    };

    const verificarInput = () => {
        const val = parseInt(input);
        if (isNaN(val)) return;
        const ok = val === ec.x;
        resolver(ok);
        setInput('');
    };

    const resolver = (ok) => {
        setFeedback(ok ? 'ok' : 'error');
        if (ok) setCorrectas(c => c + 1);
        setVerPasos(false);
        setTimeout(() => {
            setFeedback(null);
            if (caso >= TOTAL_CASOS) finalizar(ok);
            else {
                const ne = generarEcuacion();
                setEc(ne);
                setOpciones(generarOpciones(ne.x));
                setCaso(c => c + 1);
            }
        }, 1200);
    };

    const finalizar = async (ultimaOk) => {
        setTerminado(true);
        const c = correctas + (ultimaOk ? 1 : 0);
        const seg = Math.floor((Date.now() - inicio) / 1000);
        await axios.post(route('juegos.progreso.store'), {
            alumno_id: alumno.id, juego_id: juego.id,
            puntaje: c * 10, tiempo_segundos: seg,
            respuestas_correctas: c, respuestas_totales: TOTAL_CASOS,
        }).catch(() => {});
    };

    if (terminado) return (
        <div className="flex flex-col items-center gap-6 py-12 text-center">
            <div className="text-7xl">🕵️</div>
            <h2 className="text-3xl font-extrabold text-gray-800">¡Casos cerrados!</h2>
            <div className="bg-slate-50 rounded-2xl px-10 py-6">
                <p className="text-5xl font-black text-slate-700">{correctas}/{TOTAL_CASOS}</p>
                <p className="text-gray-500 mt-1">misterios resueltos</p>
            </div>
            {correctas >= 8 && <p className="text-yellow-500 font-bold">🏅 Detective Matemático desbloqueado!</p>}
            <button onClick={() => window.location.reload()} className="bg-slate-700 hover:bg-slate-800 text-white px-8 py-3 rounded-2xl font-bold shadow-lg transition">
                Nuevos casos
            </button>
        </div>
    );

    return (
        <div className="flex flex-col gap-5">
            <div className="flex justify-between bg-slate-100 rounded-2xl px-5 py-3">
                <span className="text-sm text-slate-700 font-medium">🕵️ Caso {caso}/{TOTAL_CASOS}</span>
                <span className="text-sm text-green-700 font-medium">✅ {correctas} resueltos</span>
            </div>

            {/* Tablero de detective */}
            <div className={`bg-slate-800 rounded-2xl p-5 shadow-inner border-2 transition
                ${feedback === 'ok' ? 'border-green-500' : feedback === 'error' ? 'border-red-500' : 'border-transparent'}`}>
                <div className="flex items-center gap-2 mb-3">
                    <span className="text-xl">🔍</span>
                    <span className="text-slate-400 text-xs font-mono uppercase tracking-widest">Expediente #{caso.toString().padStart(3,'0')}</span>
                </div>
                <p className="text-slate-200 text-sm leading-relaxed mb-3">{ec.enunciado}</p>
                <div className="bg-slate-900 rounded-xl px-4 py-3 font-mono text-yellow-300 text-lg font-bold text-center">
                    {ec.ecuacion}
                </div>
            </div>

            {/* Pistas */}
            <button onClick={() => setVerPasos(v => !v)} className="text-sm text-slate-500 underline text-center">
                {verPasos ? '▲ Ocultar pistas' : '🔍 Ver pistas de resolución'}
            </button>
            {verPasos && (
                <div className="bg-yellow-50 border border-yellow-200 rounded-2xl p-4 text-sm space-y-1">
                    {pasosResolucion(ec).map((p, i) => (
                        <p key={i} className={i === 3 ? 'font-bold text-green-700' : 'text-gray-700'}>{p}</p>
                    ))}
                </div>
            )}

            {/* Modo: opciones o libre */}
            <div className="flex gap-2 justify-center">
                <button onClick={() => setModoLibre(false)}
                    className={`text-sm px-3 py-1 rounded-full transition ${!modoLibre ? 'bg-slate-700 text-white' : 'bg-gray-100 text-gray-500'}`}>
                    Opciones múltiples
                </button>
                <button onClick={() => setModoLibre(true)}
                    className={`text-sm px-3 py-1 rounded-full transition ${modoLibre ? 'bg-slate-700 text-white' : 'bg-gray-100 text-gray-500'}`}>
                    Escribir respuesta
                </button>
            </div>

            {!modoLibre ? (
                <div className="grid grid-cols-2 gap-3">
                    {opciones.map((op, i) => (
                        <button key={i} onClick={() => elegir(op)}
                            className={`py-5 rounded-2xl text-2xl font-bold border-2 transition-all
                                ${feedback && op === ec.x ? 'border-green-400 bg-green-50 text-green-700 scale-105' :
                                  feedback === 'error' && op !== ec.x ? 'opacity-30 border-gray-100' :
                                  'border-slate-200 bg-white hover:border-slate-500 hover:bg-slate-50 hover:scale-105'}`}>
                            x = {op}
                        </button>
                    ))}
                </div>
            ) : (
                <div className="flex gap-3">
                    <input type="number" value={input} onChange={e => setInput(e.target.value)}
                        onKeyDown={e => e.key === 'Enter' && verificarInput()}
                        className={`flex-1 text-center text-3xl font-bold py-4 rounded-2xl border-2 outline-none transition
                            ${feedback === 'ok' ? 'border-green-400 bg-green-50' :
                              feedback === 'error' ? 'border-red-400 bg-red-50' :
                              'border-slate-200 focus:border-slate-500'}`}
                        placeholder="x = ?" />
                    <button onClick={verificarInput} disabled={!input || !!feedback}
                        className="bg-slate-700 hover:bg-slate-800 disabled:opacity-40 text-white px-6 rounded-2xl font-bold transition">
                        →
                    </button>
                </div>
            )}

            {feedback && (
                <div className={`text-center text-xl font-bold py-2 rounded-xl
                    ${feedback === 'ok' ? 'text-green-600 bg-green-50' : 'text-red-500 bg-red-50'}`}>
                    {feedback === 'ok' ? '✅ ¡Caso resuelto!' : `❌ La incógnita era x = ${ec.x}`}
                </div>
            )}
        </div>
    );
}
