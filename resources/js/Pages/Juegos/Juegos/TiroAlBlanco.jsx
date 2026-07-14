import { useState, useEffect, useRef } from 'react';
import axios from 'axios';

const POTENCIAS = [10, 100, 1000];
const TOTAL_DARDOS = 10;

function generarPregunta() {
    const base     = Math.floor(Math.random() * 99) + 1;
    const potencia = POTENCIAS[Math.floor(Math.random() * POTENCIAS.length)];
    return { base, potencia, resultado: base * potencia };
}

// Genera 4 opciones (1 correcta + 3 distractores)
function generarOpciones(correcto, potencia) {
    const set = new Set([correcto]);
    const otrasPot = POTENCIAS.filter(p => p !== potencia);
    // base de la pregunta inferida
    const base = correcto / potencia;
    while (set.size < 4) {
        const p = POTENCIAS[Math.floor(Math.random() * POTENCIAS.length)];
        const b = Math.floor(Math.random() * 99) + 1;
        set.add(b * p);
    }
    return [...set].sort(() => Math.random() - 0.5);
}

// Anillo del blanco: 50, 30, 20, 10 puntos de interior a exterior
const ANILLOS = [
    { r: 25, puntos: 50, color: '#fca5a5', label: '50' },
    { r: 50, puntos: 30, color: '#fdba74', label: '30' },
    { r: 75, puntos: 20, color: '#86efac', label: '20' },
    { r: 100,puntos: 10, color: '#93c5fd', label: '10' },
];

export default function TiroAlBlanco({ alumno, juego }) {
    const [dardo, setDardo]         = useState(1);
    const [pregunta, setPregunta]   = useState(generarPregunta);
    const [opciones, setOpciones]   = useState(() => {
        const p = generarPregunta();
        return generarOpciones(p.resultado, p.potencia);
    });
    const [puntaje, setPuntaje]     = useState(0);
    const [feedback, setFeedback]   = useState(null); // {ok, puntos}
    const [dardosLanzados, setDL]   = useState([]); // {x,y,ok}
    const [terminado, setTerminado] = useState(false);
    const [correctas, setCorrectas] = useState(0);
    const [inicio] = useState(Date.now());
    const blancoRef = useRef();

    useEffect(() => {
        const p = generarPregunta();
        setPregunta(p);
        setOpciones(generarOpciones(p.resultado, p.potencia));
    }, [dardo]);

    const elegir = (opcion) => {
        if (feedback) return;
        const ok = opcion === pregunta.resultado;
        // Punto aleatorio en el blanco según acierto
        const anillo = ok ? ANILLOS[0] : ANILLOS[3];
        const puntos = ok ? 50 : 0;
        const angulo = Math.random() * 2 * Math.PI;
        const radio  = Math.random() * (ok ? 22 : anillo.r);
        const x      = 100 + radio * Math.cos(angulo);
        const y      = 100 + radio * Math.sin(angulo);
        setDardosLanzados(d => [...d, { x, y, ok }]);
        setFeedback({ ok, puntos });
        if (ok) { setPuntaje(p => p + puntos); setCorrectas(c => c + 1); }

        setTimeout(() => {
            setFeedback(null);
            if (dardo >= TOTAL_DARDOS) finalizar(ok, puntaje + (ok ? puntos : 0));
            else setDardo(d => d + 1);
        }, 900);
    };

    const finalizar = async (ultimaOk, puntajeFinal) => {
        setTerminado(true);
        const seg = Math.floor((Date.now() - inicio) / 1000);
        await axios.post(route('juegos.progreso.store'), {
            alumno_id: alumno.id, juego_id: juego.id,
            puntaje: puntajeFinal, tiempo_segundos: seg,
            respuestas_correctas: correctas + (ultimaOk ? 1 : 0),
            respuestas_totales: TOTAL_DARDOS,
        }).catch(() => {});
    };

    if (terminado) return (
        <div className="flex flex-col items-center gap-6 py-12 text-center">
            <div className="text-7xl">🎯</div>
            <h2 className="text-3xl font-extrabold text-gray-800">¡Todos los dardos lanzados!</h2>
            <div className="bg-red-50 rounded-2xl px-10 py-6">
                <p className="text-5xl font-black text-red-500">{puntaje}</p>
                <p className="text-gray-500 mt-1">puntos en {TOTAL_DARDOS} dardos</p>
            </div>
            <button onClick={() => window.location.reload()}
                className="bg-red-500 hover:bg-red-600 text-white px-8 py-3 rounded-2xl font-bold text-lg shadow-lg transition">
                Lanzar de nuevo
            </button>
        </div>
    );

    return (
        <div className="flex flex-col gap-5">
            {/* HUD */}
            <div className="flex justify-between items-center bg-red-50 rounded-2xl px-5 py-3">
                <span className="text-sm text-red-700 font-medium">🎯 Dardo {dardo}/{TOTAL_DARDOS}</span>
                <span className="text-2xl font-black text-red-600">{puntaje} pts</span>
            </div>

            {/* Blanco SVG */}
            <div className="flex justify-center">
                <svg width={200} height={200} viewBox="0 0 200 200">
                    {[...ANILLOS].reverse().map(a => (
                        <circle key={a.r} cx={100} cy={100} r={a.r} fill={a.color} stroke="white" strokeWidth={2} />
                    ))}
                    {/* Centro */}
                    <circle cx={100} cy={100} r={8} fill="#dc2626" />
                    {/* Dardos lanzados */}
                    {dardosLanzados.map((d, i) => (
                        <g key={i}>
                            <circle cx={d.x} cy={d.y} r={5} fill={d.ok ? '#166534' : '#7f1d1d'} opacity={0.8} />
                            <line x1={d.x} y1={d.y} x2={d.x + 8} y2={d.y - 10}
                                stroke={d.ok ? '#15803d' : '#991b1b'} strokeWidth={2} />
                        </g>
                    ))}
                </svg>
            </div>

            {/* Pregunta */}
            <div className="bg-white border-2 border-gray-100 rounded-2xl py-5 text-center shadow-sm">
                <p className="text-gray-400 text-sm mb-1">¿Cuánto es?</p>
                <p className="text-4xl font-black text-gray-800 font-mono">
                    {pregunta.base} × {pregunta.potencia} = ?
                </p>
            </div>

            {/* Opciones */}
            <div className="grid grid-cols-2 gap-3">
                {opciones.map((op, i) => (
                    <button key={i} onClick={() => elegir(op)} disabled={!!feedback}
                        className={`py-4 rounded-2xl text-xl font-bold border-2 transition
                            ${feedback && op === pregunta.resultado ? 'border-green-400 bg-green-50 text-green-700' :
                              feedback && op !== pregunta.resultado ? 'border-gray-100 bg-gray-50 text-gray-300 opacity-50' :
                              'border-gray-200 bg-white hover:border-red-400 hover:bg-red-50 hover:text-red-700'}`}>
                        {op.toLocaleString()}
                    </button>
                ))}
            </div>

            {feedback && (
                <div className={`text-center text-xl font-bold py-2 rounded-xl
                    ${feedback.ok ? 'text-green-600 bg-green-50' : 'text-red-500 bg-red-50'}`}>
                    {feedback.ok ? `✅ ¡Al centro! +${feedback.puntos} pts` : `❌ Era ${pregunta.resultado.toLocaleString()}`}
                </div>
            )}
        </div>
    );
}
