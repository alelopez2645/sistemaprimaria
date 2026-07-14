import { useState, useRef } from 'react';
import axios from 'axios';

const TOTAL_RONDAS = 12;
const RANGO = 20; // -20 a +20

function generarDesafio() {
    const tipos = ['ubicar', 'comparar', 'sumar', 'restar'];
    const tipo  = tipos[Math.floor(Math.random() * tipos.length)];

    if (tipo === 'ubicar') {
        const n = Math.floor(Math.random() * (RANGO * 2 + 1)) - RANGO;
        return { tipo, pregunta: `¿Dónde está el ${n} en la recta?`, correcto: n, n };
    }
    if (tipo === 'comparar') {
        const a = Math.floor(Math.random() * 21) - 10;
        let b;
        do { b = Math.floor(Math.random() * 21) - 10; } while (b === a);
        const correcto = a > b ? a : b;
        return { tipo, pregunta: `¿Cuál es mayor: ${a} o ${b}?`, correcto, opciones: [a, b].sort(() => Math.random() - 0.5) };
    }
    if (tipo === 'sumar') {
        const a = Math.floor(Math.random() * 11) - 5;
        const b = Math.floor(Math.random() * 11) - 5;
        return { tipo, pregunta: `¿Cuánto es ${a} + (${b})?`, correcto: a + b, a, b };
    }
    // restar
    const a = Math.floor(Math.random() * 11) - 5;
    const b = Math.floor(Math.random() * 11) - 5;
    return { tipo, pregunta: `¿Cuánto es ${a} − (${b})?`, correcto: a - b, a, b };
}

function generarOpcionesNeg(correcto) {
    const set = new Set([correcto]);
    while (set.size < 4) {
        const off = Math.floor(Math.random() * 7) - 3;
        if (off !== 0) set.add(correcto + off);
    }
    return [...set].sort(() => Math.random() - 0.5);
}

// Recta numérica SVG interactiva
function RectaNum({ min = -20, max = 20, marcado = null, onClick }) {
    const W = 320, H = 60, pad = 20;
    const toX = (n) => pad + ((n - min) / (max - min)) * (W - 2 * pad);

    return (
        <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} className="cursor-pointer select-none w-full"
            onClick={(e) => {
                const rect = e.currentTarget.getBoundingClientRect();
                const x    = e.clientX - rect.left;
                const n    = Math.round(min + ((x - pad) / (W - 2 * pad)) * (max - min));
                if (n >= min && n <= max) onClick(n);
            }}>
            {/* Línea */}
            <line x1={pad} y1={H/2} x2={W - pad} y2={H/2} stroke="#6366f1" strokeWidth={2} />
            {/* Marcas */}
            {Array.from({ length: max - min + 1 }, (_, i) => min + i).map(n => (
                <g key={n}>
                    <line x1={toX(n)} y1={H/2 - (n % 5 === 0 ? 8 : 4)} x2={toX(n)} y2={H/2 + (n % 5 === 0 ? 8 : 4)}
                        stroke={n === 0 ? '#dc2626' : '#a5b4fc'} strokeWidth={n === 0 ? 2 : 1} />
                    {n % 5 === 0 && (
                        <text x={toX(n)} y={H - 4} textAnchor="middle" fontSize={10} fill={n < 0 ? '#dc2626' : n > 0 ? '#16a34a' : '#374151'} fontWeight="bold">{n}</text>
                    )}
                </g>
            ))}
            {/* Marcado */}
            {marcado !== null && (
                <circle cx={toX(marcado)} cy={H/2} r={7} fill="#f59e0b" stroke="#d97706" strokeWidth={2} />
            )}
        </svg>
    );
}

export default function ExploradoresDeNegativos({ alumno, juego }) {
    const [ronda, setRonda]         = useState(1);
    const [desafio, setDesafio]     = useState(generarDesafio);
    const [opciones, setOpciones]   = useState(() => { const d = generarDesafio(); return generarOpcionesNeg(d.correcto); });
    const [marcado, setMarcado]     = useState(null);
    const [feedback, setFeedback]   = useState(null);
    const [correctas, setCorrectas] = useState(0);
    const [terminado, setTerminado] = useState(false);
    const [inicio] = useState(Date.now());

    const avanzar = (ok) => {
        setTimeout(() => {
            setFeedback(null); setMarcado(null);
            if (ronda >= TOTAL_RONDAS) finalizar(ok);
            else {
                const nd = generarDesafio();
                setDesafio(nd);
                setOpciones(generarOpcionesNeg(nd.correcto));
                setRonda(r => r + 1);
            }
        }, 1000);
    };

    const elegirOpcion = (op) => {
        if (feedback) return;
        const ok = op === desafio.correcto;
        setFeedback(ok ? 'ok' : 'error');
        if (ok) setCorrectas(c => c + 1);
        avanzar(ok);
    };

    const clickRecta = (n) => {
        if (desafio.tipo !== 'ubicar' || feedback) return;
        setMarcado(n);
        const ok = n === desafio.correcto;
        setFeedback(ok ? 'ok' : 'error');
        if (ok) setCorrectas(c => c + 1);
        avanzar(ok);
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
            <div className="text-7xl">🧭</div>
            <h2 className="text-3xl font-extrabold text-gray-800">¡Exploración completa!</h2>
            <div className="bg-red-50 rounded-2xl px-10 py-6">
                <p className="text-5xl font-black text-red-500">{correctas}/{TOTAL_RONDAS}</p>
                <p className="text-gray-500 mt-1">territorios descubiertos</p>
            </div>
            <button onClick={() => window.location.reload()} className="bg-red-500 hover:bg-red-600 text-white px-8 py-3 rounded-2xl font-bold shadow-lg transition">
                Explorar de nuevo
            </button>
        </div>
    );

    return (
        <div className="flex flex-col gap-5">
            <div className="flex justify-between bg-red-50 rounded-2xl px-5 py-3">
                <span className="text-sm text-red-700 font-medium">Ronda {ronda}/{TOTAL_RONDAS}</span>
                <span className="text-sm text-green-700 font-medium">✅ {correctas} correctas</span>
            </div>

            {/* Recta numérica siempre visible */}
            <div className="bg-white border-2 border-indigo-100 rounded-2xl p-4 shadow-sm">
                <p className="text-xs text-gray-400 text-center mb-2">Recta numérica</p>
                <RectaNum min={-20} max={20} marcado={marcado} onClick={clickRecta} />
                {desafio.tipo === 'ubicar' && !feedback && (
                    <p className="text-xs text-center text-indigo-400 mt-1">↑ Tocá la recta para ubicar el número</p>
                )}
            </div>

            {/* Pregunta */}
            <div className={`bg-white border-2 rounded-2xl py-6 px-4 text-center shadow-sm transition
                ${feedback === 'ok' ? 'border-green-400' : feedback === 'error' ? 'border-red-400' : 'border-gray-100'}`}>
                <p className="text-2xl font-black text-gray-800">{desafio.pregunta}</p>
            </div>

            {/* Opciones (excepto para "ubicar" que usa la recta) */}
            {desafio.tipo !== 'ubicar' && (
                <div className="grid grid-cols-2 gap-3">
                    {opciones.map((op, i) => (
                        <button key={i} onClick={() => elegirOpcion(op)}
                            className={`py-5 rounded-2xl text-2xl font-bold border-2 transition-all
                                ${feedback && op === desafio.correcto ? 'border-green-400 bg-green-50 text-green-700 scale-105' :
                                  feedback === 'error' && op !== desafio.correcto ? 'opacity-30 border-gray-100' :
                                  op < 0 ? 'border-red-200 bg-red-50 text-red-600 hover:border-red-400 hover:scale-105' :
                                  'border-green-200 bg-green-50 text-green-700 hover:border-green-400 hover:scale-105'}`}>
                            {op}
                        </button>
                    ))}
                </div>
            )}

            {feedback && (
                <div className={`text-center text-xl font-bold py-2 rounded-xl
                    ${feedback === 'ok' ? 'text-green-600 bg-green-50' : 'text-red-500 bg-red-50'}`}>
                    {feedback === 'ok' ? '✅ ¡Explorador certero!' : `❌ Era ${desafio.correcto}`}
                </div>
            )}
        </div>
    );
}
