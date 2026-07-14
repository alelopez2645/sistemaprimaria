import { useState, useRef } from 'react';
import axios from 'axios';

const GRID = 10;
const TOTAL_RONDAS = 8;

function generarDesafio() {
    const area = [6, 8, 9, 10, 12, 15, 16, 18, 20, 24][Math.floor(Math.random() * 10)];
    return { area };
}

// Factorizaciones posibles de un número dentro del grid 10x10
function factorizaciones(area) {
    const pares = [];
    for (let a = 1; a <= GRID; a++) {
        if (area % a === 0 && area / a <= GRID) pares.push([a, area / a]);
    }
    return pares;
}

const CELDA = 28; // px por celda

export default function ConstructorDeAreas({ alumno, juego }) {
    const [ronda, setRonda]         = useState(1);
    const [desafio, setDesafio]     = useState(generarDesafio);
    const [inicio_drag, setIniDrag] = useState(null); // {row,col}
    const [fin_drag, setFinDrag]    = useState(null);
    const [rect1, setRect1]         = useState(null); // {r1,c1,r2,c2}
    const [rect2, setRect2]         = useState(null);
    const [paso, setPaso]           = useState(1); // 1: dibuja rect1, 2: rect2
    const [feedback, setFeedback]   = useState(null);
    const [correctas, setCorrectas] = useState(0);
    const [terminado, setTerminado] = useState(false);
    const [inicio] = useState(Date.now());

    const areaRect = (r) => r ? (Math.abs(r.r2 - r.r1) + 1) * (Math.abs(r.c2 - r.c1) + 1) : 0;

    const iniciarDrag = (r, c) => setIniDrag({ r, c });
    const continuarDrag = (r, c) => { if (inicio_drag) setFinDrag({ r, c }); };
    const soltarDrag = (r, c) => {
        if (!inicio_drag) return;
        const [r1, r2] = [Math.min(inicio_drag.r, r), Math.max(inicio_drag.r, r)];
        const [c1, c2] = [Math.min(inicio_drag.c, c), Math.max(inicio_drag.c, c)];
        const nuevoPaso = paso === 1 ? 2 : 1;
        if (paso === 1) setRect1({ r1, c1, r2, c2 });
        else setRect2({ r1, c1, r2, c2 });
        setPaso(nuevoPaso);
        setIniDrag(null); setFinDrag(null);
    };

    const rectActual = () => {
        if (!inicio_drag || !fin_drag) return null;
        return {
            r1: Math.min(inicio_drag.r, fin_drag.r), r2: Math.max(inicio_drag.r, fin_drag.r),
            c1: Math.min(inicio_drag.c, fin_drag.c), c2: Math.max(inicio_drag.c, fin_drag.c),
        };
    };

    const inRect = (r, c, rect) =>
        rect && r >= rect.r1 && r <= rect.r2 && c >= rect.c1 && c <= rect.c2;

    const verificar = () => {
        const a1 = areaRect(rect1), a2 = areaRect(rect2);
        const ok = a1 === desafio.area && a2 === desafio.area &&
            JSON.stringify(rect1) !== JSON.stringify(rect2); // diferentes
        setFeedback(ok ? 'ok' : 'error');
        if (ok) setCorrectas(c => c + 1);
        setTimeout(() => {
            setFeedback(null); setRect1(null); setRect2(null); setPaso(1);
            if (ronda >= TOTAL_RONDAS) finalizar(ok);
            else { setRonda(r => r + 1); setDesafio(generarDesafio()); }
        }, 1200);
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

    const limpiar = () => { setRect1(null); setRect2(null); setPaso(1); };

    if (terminado) return (
        <div className="flex flex-col items-center gap-6 py-12 text-center">
            <div className="text-7xl">🏗️</div>
            <h2 className="text-3xl font-extrabold text-gray-800">¡Construcción terminada!</h2>
            <div className="bg-blue-50 rounded-2xl px-10 py-6">
                <p className="text-5xl font-black text-blue-600">{correctas}/{TOTAL_RONDAS}</p>
                <p className="text-gray-500 mt-1">edificios construidos</p>
            </div>
            <button onClick={() => window.location.reload()}
                className="bg-blue-600 hover:bg-blue-700 text-white px-8 py-3 rounded-2xl font-bold text-lg shadow-lg transition">
                Construir de nuevo
            </button>
        </div>
    );

    const ra = rectActual();

    return (
        <div className="flex flex-col gap-5">
            {/* HUD */}
            <div className="flex justify-between bg-blue-50 rounded-2xl px-5 py-3">
                <span className="text-sm text-blue-700 font-medium">Ronda {ronda}/{TOTAL_RONDAS}</span>
                <span className="text-sm text-green-700 font-medium">✅ {correctas} correctas</span>
            </div>

            {/* Instrucción */}
            <div className="bg-gradient-to-br from-blue-50 to-indigo-50 rounded-2xl p-4 text-center shadow-inner">
                <p className="text-gray-500 text-sm">Dibujá <strong>2 rectángulos distintos</strong> de área</p>
                <p className="text-5xl font-black text-blue-700">{desafio.area} cm²</p>
                <p className="text-xs text-gray-400 mt-1">
                    Posibles: {factorizaciones(desafio.area).map(([a, b]) => `${a}×${b}`).join(', ')}
                </p>
                <div className="flex justify-center gap-4 mt-2 text-sm">
                    <span className={`px-3 py-1 rounded-full font-medium ${rect1 ? 'bg-blue-200 text-blue-800' : paso === 1 ? 'bg-blue-500 text-white' : 'bg-gray-100 text-gray-400'}`}>
                        Rect 1 {rect1 ? `(${areaRect(rect1)} cm²)` : paso === 1 ? '← dibujar' : ''}
                    </span>
                    <span className={`px-3 py-1 rounded-full font-medium ${rect2 ? 'bg-green-200 text-green-800' : paso === 2 ? 'bg-green-500 text-white' : 'bg-gray-100 text-gray-400'}`}>
                        Rect 2 {rect2 ? `(${areaRect(rect2)} cm²)` : paso === 2 ? '← dibujar' : ''}
                    </span>
                </div>
            </div>

            {/* Cuadrícula */}
            <div className="overflow-auto">
                <div
                    className="inline-grid gap-0 border border-gray-300 select-none"
                    style={{ gridTemplateColumns: `repeat(${GRID}, ${CELDA}px)` }}
                    onMouseLeave={() => { setIniDrag(null); setFinDrag(null); }}
                >
                    {Array.from({ length: GRID }).map((_, r) =>
                        Array.from({ length: GRID }).map((_, c) => {
                            const enR1  = inRect(r, c, rect1);
                            const enR2  = inRect(r, c, rect2);
                            const enAct = inRect(r, c, ra);
                            return (
                                <div key={`${r}-${c}`}
                                    className={`border border-gray-200 cursor-crosshair transition-colors
                                        ${enR1 ? 'bg-blue-200' : enR2 ? 'bg-green-200' : enAct ? 'bg-indigo-100' : 'bg-white hover:bg-gray-50'}`}
                                    style={{ width: CELDA, height: CELDA }}
                                    onMouseDown={() => iniciarDrag(r, c)}
                                    onMouseEnter={() => continuarDrag(r, c)}
                                    onMouseUp={() => soltarDrag(r, c)}
                                />
                            );
                        })
                    )}
                </div>
            </div>

            {feedback && (
                <div className={`text-center text-xl font-bold py-2 rounded-xl
                    ${feedback === 'ok' ? 'text-green-600 bg-green-50' : 'text-red-500 bg-red-50'}`}>
                    {feedback === 'ok'
                        ? `✅ ¡Perfecto! Dos rectángulos de ${desafio.area} cm²`
                        : `❌ Revisá que ambos tengan exactamente ${desafio.area} cm² y sean distintos`}
                </div>
            )}

            <div className="flex gap-3">
                <button onClick={limpiar}
                    className="flex-1 bg-gray-200 hover:bg-gray-300 text-gray-700 py-3 rounded-2xl font-bold transition">
                    🗑 Limpiar
                </button>
                <button onClick={verificar} disabled={!rect1 || !rect2 || !!feedback}
                    className="flex-2 bg-blue-600 hover:bg-blue-700 disabled:opacity-40 text-white px-8 py-3 rounded-2xl font-bold shadow-lg transition">
                    ✔ Verificar
                </button>
            </div>
        </div>
    );
}
