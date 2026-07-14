import { useState, useEffect } from 'react';
import axios from 'axios';

const META_CIMA = 10; // aciertos consecutivos para coronar

function generarResta() {
    const b = Math.floor(Math.random() * 20) + 5; // 5-24
    const a = Math.floor(Math.random() * b) + 1;   // 1 a b
    return { minuendo: b, sustraendo: a, resultado: b - a };
}

export default function EscaladaDeRestas({ alumno, juego }) {
    const [montanas, setMontanas]     = useState(0);  // cimas coronadas
    const [altura, setAltura]         = useState(0);  // aciertos consecutivos (0-10)
    const [resta, setResta]           = useState(generarResta);
    const [input, setInput]           = useState('');
    const [feedback, setFeedback]     = useState(null);
    const [terminado, setTerminado]   = useState(false);
    const [vidas, setVidas]           = useState(3);
    const [inicio] = useState(Date.now());
    const [totalCorrectas, setTotalCorrectas] = useState(0);
    const [totalRespondidas, setTotalRespondidas] = useState(0);

    const responder = () => {
        if (!input) return;
        const ok = parseInt(input) === resta.resultado;
        setFeedback(ok ? 'ok' : 'error');
        setTotalRespondidas(r => r + 1);

        if (ok) {
            setTotalCorrectas(c => c + 1);
            const nueva = altura + 1;
            if (nueva >= META_CIMA) {
                setMontanas(m => m + 1);
                setAltura(0);
            } else {
                setAltura(nueva);
            }
        } else {
            const nuevasVidas = vidas - 1;
            setVidas(nuevasVidas);
            setAltura(Math.max(0, altura - 2)); // baja el escalador
            if (nuevasVidas <= 0) {
                setTimeout(() => finalizar(), 800);
                return;
            }
        }

        setTimeout(() => {
            setFeedback(null);
            setInput('');
            setResta(generarResta());
        }, 700);
    };

    const finalizar = async () => {
        setTerminado(true);
        const seg = Math.floor((Date.now() - inicio) / 1000);
        await axios.post(route('juegos.progreso.store'), {
            alumno_id: alumno.id, juego_id: juego.id,
            puntaje: montanas * 50 + totalCorrectas * 5,
            tiempo_segundos: seg,
            respuestas_correctas: totalCorrectas,
            respuestas_totales: totalRespondidas,
        }).catch(() => {});
    };

    useEffect(() => {
        const handler = (e) => { if (e.key === 'Enter') responder(); };
        window.addEventListener('keydown', handler);
        return () => window.removeEventListener('keydown', handler);
    }, [input, resta, altura, vidas]);

    if (terminado) return (
        <div className="flex flex-col items-center gap-6 py-12 text-center">
            <div className="text-7xl">⛰️</div>
            <h2 className="text-3xl font-extrabold text-gray-800">¡Expedición terminada!</h2>
            <div className="flex gap-4">
                <div className="bg-emerald-50 rounded-2xl px-8 py-4 text-center">
                    <p className="text-4xl font-black text-emerald-600">{montanas}</p>
                    <p className="text-sm text-gray-500">🏔️ cimas</p>
                </div>
                <div className="bg-indigo-50 rounded-2xl px-8 py-4 text-center">
                    <p className="text-4xl font-black text-indigo-600">{totalCorrectas}</p>
                    <p className="text-sm text-gray-500">aciertos</p>
                </div>
            </div>
            <button onClick={() => window.location.reload()}
                className="bg-emerald-600 hover:bg-emerald-700 text-white px-8 py-3 rounded-2xl font-bold text-lg shadow-lg transition">
                Escalar de nuevo
            </button>
        </div>
    );

    // Escalador visual: altura como porcentaje de la montaña
    const progresoPct = (altura / META_CIMA) * 100;

    return (
        <div className="flex flex-col gap-5">
            {/* HUD */}
            <div className="flex justify-between items-center bg-emerald-50 rounded-2xl px-5 py-3">
                <div className="flex gap-1">
                    {Array.from({ length: 3 }).map((_, i) => (
                        <span key={i} className={`text-xl ${i < vidas ? '❤️' : '🖤'}`} />
                    ))}
                </div>
                <span className="text-sm font-bold text-emerald-700">🏔️ {montanas} cimas</span>
                <span className="text-sm font-medium text-gray-500">{totalCorrectas} ✅</span>
            </div>

            {/* Montaña con escalador */}
            <div className="bg-gradient-to-b from-sky-100 to-emerald-50 rounded-2xl p-5 shadow-inner">
                <div className="relative h-32">
                    {/* Montaña SVG */}
                    <svg viewBox="0 0 300 120" className="w-full h-full">
                        <polygon points="150,10 290,110 10,110" fill="#6ee7b7" stroke="#34d399" strokeWidth="2" />
                        <polygon points="150,10 175,50 125,50" fill="white" opacity="0.7" />
                    </svg>
                    {/* Escalador emoji posicionado en la montaña */}
                    <div
                        className="absolute transition-all duration-500 text-2xl"
                        style={{
                            bottom: `${20 + progresoPct * 0.7}%`,
                            left: `${50 - progresoPct * 0.2}%`,
                            transform: 'translateX(-50%)',
                        }}
                    >
                        🧗
                    </div>
                    {/* Bandera en la cima */}
                    <div className="absolute top-1 left-1/2 -translate-x-1/2 text-xl">🚩</div>
                </div>

                {/* Barra de progreso */}
                <div className="mt-2 bg-gray-200 rounded-full h-2 overflow-hidden">
                    <div
                        className="h-full bg-emerald-500 rounded-full transition-all duration-500"
                        style={{ width: `${progresoPct}%` }}
                    />
                </div>
                <p className="text-center text-xs text-gray-400 mt-1">{altura}/{META_CIMA} escalones</p>
            </div>

            {/* Resta */}
            <div className="bg-white border-2 border-gray-100 rounded-2xl py-6 text-center shadow-sm">
                <p className="text-5xl font-black text-gray-800 tracking-widest font-mono">
                    {resta.minuendo} − {resta.sustraendo} = ?
                </p>
            </div>

            {/* Input */}
            <div className="flex gap-3">
                <input
                    type="number"
                    value={input}
                    onChange={e => setInput(e.target.value)}
                    onKeyDown={e => e.key === 'Enter' && responder()}
                    className={`flex-1 text-center text-3xl font-bold py-4 rounded-2xl border-2 outline-none transition
                        ${feedback === 'ok' ? 'border-green-400 bg-green-50' :
                          feedback === 'error' ? 'border-red-400 bg-red-50' :
                          'border-gray-200 focus:border-emerald-400'}`}
                    placeholder="?"
                    autoFocus
                />
                <button onClick={responder} disabled={!input || !!feedback}
                    className="bg-emerald-600 hover:bg-emerald-700 disabled:opacity-40 text-white px-8 rounded-2xl font-bold text-xl shadow-lg transition">
                    →
                </button>
            </div>

            {feedback && (
                <div className={`text-center text-xl font-bold py-2 rounded-xl
                    ${feedback === 'ok' ? 'text-green-600 bg-green-50' : 'text-red-500 bg-red-50'}`}>
                    {feedback === 'ok' ? '✅ ¡Subís!' : `❌ Era ${resta.resultado} — bajás 2 escalones`}
                </div>
            )}
        </div>
    );
}
