import { useState, useEffect, useRef } from 'react';
import axios from 'axios';

const FIGURAS = [
    { nombre: 'círculo',    emoji: '🔵', color: '#60a5fa' },
    { nombre: 'cuadrado',   emoji: '🟥', color: '#f87171' },
    { nombre: 'triángulo',  emoji: '🔺', color: '#34d399' },
    { nombre: 'estrella',   emoji: '⭐', color: '#fbbf24' },
    { nombre: 'rectángulo', emoji: '🟦', color: '#818cf8' },
];

const TOTAL_RONDAS = 12;

function figurasAleatorias(objetivo) {
    const pool = [];
    // 1-2 del objetivo
    const cantObj = Math.random() > 0.5 ? 2 : 1;
    for (let i = 0; i < cantObj; i++) pool.push({ ...objetivo, id: Math.random() });
    // resto distinto
    const otros = FIGURAS.filter(f => f.nombre !== objetivo.nombre);
    const total = 6;
    for (let i = pool.length; i < total; i++) {
        pool.push({ ...otros[Math.floor(Math.random() * otros.length)], id: Math.random() });
    }
    // mezclar
    return pool.sort(() => Math.random() - 0.5);
}

// Componente SVG para cada figura
function FiguraSVG({ figura, size = 60 }) {
    const c = figura.color;
    if (figura.nombre === 'círculo')
        return <svg width={size} height={size}><circle cx={size/2} cy={size/2} r={size/2 - 4} fill={c} /></svg>;
    if (figura.nombre === 'cuadrado')
        return <svg width={size} height={size}><rect x={4} y={4} width={size-8} height={size-8} fill={c} rx={4} /></svg>;
    if (figura.nombre === 'triángulo')
        return <svg width={size} height={size}><polygon points={`${size/2},4 ${size-4},${size-4} 4,${size-4}`} fill={c} /></svg>;
    if (figura.nombre === 'estrella') {
        const pts = [];
        for (let i = 0; i < 10; i++) {
            const r = i % 2 === 0 ? size/2 - 4 : size/4;
            const a = (i * Math.PI) / 5 - Math.PI / 2;
            pts.push(`${size/2 + r*Math.cos(a)},${size/2 + r*Math.sin(a)}`);
        }
        return <svg width={size} height={size}><polygon points={pts.join(' ')} fill={c} /></svg>;
    }
    // rectángulo
    return <svg width={size} height={size*0.6}><rect x={4} y={4} width={size-8} height={size*0.6-8} fill={c} rx={4} /></svg>;
}

export default function PescaDeFiguras({ alumno, juego }) {
    const [ronda, setRonda]           = useState(1);
    const [objetivo, setObjetivo]     = useState(() => FIGURAS[Math.floor(Math.random() * FIGURAS.length)]);
    const [figuras, setFiguras]       = useState(() => figurasAleatorias(FIGURAS[0]));
    const [correctas, setCorrectas]   = useState(0);
    const [errores, setErrores]       = useState(0);
    const [seleccionada, setSel]      = useState(null); // id
    const [feedback, setFeedback]     = useState(null); // 'ok'|'error'
    const [terminado, setTerminado]   = useState(false);
    const [inicio] = useState(Date.now());

    useEffect(() => {
        const nuevo = FIGURAS[Math.floor(Math.random() * FIGURAS.length)];
        setObjetivo(nuevo);
        setFiguras(figurasAleatorias(nuevo));
    }, [ronda]);

    const tocar = (fig) => {
        if (feedback) return;
        setSel(fig.id);
        const ok = fig.nombre === objetivo.nombre;
        setFeedback(ok ? 'ok' : 'error');
        if (ok) setCorrectas(c => c + 1);
        else    setErrores(e => e + 1);

        setTimeout(() => {
            setSel(null);
            setFeedback(null);
            if (ronda >= TOTAL_RONDAS) finalizarJuego(ok);
            else setRonda(r => r + 1);
        }, 800);
    };

    const finalizarJuego = async (ultimaOk) => {
        setTerminado(true);
        const c = correctas + (ultimaOk ? 1 : 0);
        const seg = Math.floor((Date.now() - inicio) / 1000);
        await axios.post(route('juegos.progreso.store'), {
            alumno_id: alumno.id, juego_id: juego.id,
            puntaje: c * 10,
            tiempo_segundos: seg,
            respuestas_correctas: c,
            respuestas_totales: TOTAL_RONDAS,
        }).catch(() => {});
    };

    if (terminado) return (
        <div className="flex flex-col items-center gap-6 py-12 text-center">
            <div className="text-7xl">🎣</div>
            <h2 className="text-3xl font-extrabold text-gray-800">¡Pesca terminada!</h2>
            <div className="flex gap-6">
                <div className="bg-green-50 rounded-2xl px-8 py-4 text-center">
                    <p className="text-4xl font-black text-green-600">{correctas}</p>
                    <p className="text-sm text-gray-500">pescadas</p>
                </div>
                <div className="bg-red-50 rounded-2xl px-8 py-4 text-center">
                    <p className="text-4xl font-black text-red-400">{errores}</p>
                    <p className="text-sm text-gray-500">errores</p>
                </div>
            </div>
            <button onClick={() => window.location.reload()}
                className="bg-teal-500 hover:bg-teal-600 text-white px-8 py-3 rounded-2xl font-bold text-lg shadow-lg transition">
                Jugar de nuevo
            </button>
        </div>
    );

    return (
        <div className="flex flex-col gap-6">
            {/* Progreso */}
            <div className="flex justify-between items-center bg-teal-50 rounded-2xl px-5 py-3">
                <span className="text-sm text-teal-700 font-medium">Ronda {ronda}/{TOTAL_RONDAS}</span>
                <span className="text-sm text-green-700 font-medium">✅ {correctas} correctas</span>
            </div>

            {/* Objetivo */}
            <div className="bg-gradient-to-br from-sky-50 to-teal-50 rounded-2xl p-6 text-center shadow-inner">
                <p className="text-gray-500 text-sm mb-3 font-medium">Tocá todos los</p>
                <div className="flex flex-col items-center gap-2">
                    <FiguraSVG figura={objetivo} size={72} />
                    <p className="text-2xl font-black text-gray-700 capitalize">{objetivo.nombre}s</p>
                </div>
            </div>

            {/* Peces con figuras */}
            <div className="grid grid-cols-3 gap-4">
                {figuras.map(fig => (
                    <button
                        key={fig.id}
                        onClick={() => tocar(fig)}
                        className={`
                            flex flex-col items-center justify-center p-5 rounded-2xl border-2 transition-all duration-200 shadow-sm
                            ${seleccionada === fig.id
                                ? feedback === 'ok'
                                    ? 'border-green-400 bg-green-50 scale-95'
                                    : 'border-red-400 bg-red-50 scale-95'
                                : 'border-gray-200 bg-white hover:border-teal-300 hover:bg-teal-50 hover:scale-105'
                            }
                        `}
                    >
                        {/* Pez SVG decorativo */}
                        <span className="text-3xl mb-1">🐟</span>
                        <FiguraSVG figura={fig} size={50} />
                    </button>
                ))}
            </div>

            {feedback && (
                <div className={`text-center text-xl font-bold py-2 rounded-xl
                    ${feedback === 'ok' ? 'text-green-600 bg-green-50' : 'text-red-500 bg-red-50'}`}>
                    {feedback === 'ok' ? '✅ ¡Atrapado!' : '❌ ¡Esa no era!'}
                </div>
            )}
        </div>
    );
}
