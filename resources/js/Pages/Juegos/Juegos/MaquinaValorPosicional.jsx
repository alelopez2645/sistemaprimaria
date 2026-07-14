import { useState, useEffect } from 'react';
import axios from 'axios';

const TOTAL_RONDAS = 10;

function generarDesafio() {
    const decenas  = Math.floor(Math.random() * 9) + 1; // 1-9
    const unidades = Math.floor(Math.random() * 10);    // 0-9
    return { decenas, unidades, total: decenas * 10 + unidades };
}

// Barra = 10 unidades (representada visualmente)
function Barra({ activa, onClick }) {
    return (
        <button onClick={onClick}
            className={`flex flex-col gap-[2px] p-1 rounded-lg border-2 transition-all
                ${activa ? 'border-red-400 bg-red-50' : 'border-gray-200 bg-white hover:border-red-300'}`}
        >
            {Array.from({ length: 10 }).map((_, i) => (
                <div key={i} className={`h-3 w-7 rounded-sm ${activa ? 'bg-red-400' : 'bg-gray-200'}`} />
            ))}
        </button>
    );
}

function Cubo({ activo, onClick }) {
    return (
        <button onClick={onClick}
            className={`w-8 h-8 rounded-md border-2 transition-all
                ${activo ? 'border-blue-500 bg-blue-400' : 'border-gray-200 bg-white hover:border-blue-300'}`}
        />
    );
}

export default function MaquinaValorPosicional({ alumno, juego }) {
    const [ronda, setRonda]         = useState(1);
    const [desafio, setDesafio]     = useState(generarDesafio);
    const [barras, setBarras]       = useState(0);   // decenas seleccionadas
    const [cubos, setCubos]         = useState(0);   // unidades seleccionadas
    const [feedback, setFeedback]   = useState(null);
    const [correctas, setCorrectas] = useState(0);
    const [terminado, setTerminado] = useState(false);
    const [inicio] = useState(Date.now());

    const valorActual = barras * 10 + cubos;

    const verificar = () => {
        const ok = barras === desafio.decenas && cubos === desafio.unidades;
        setFeedback(ok ? 'ok' : 'error');
        if (ok) setCorrectas(c => c + 1);
        setTimeout(() => {
            setFeedback(null);
            setBarras(0); setCubos(0);
            if (ronda >= TOTAL_RONDAS) finalizar(ok);
            else { setRonda(r => r + 1); setDesafio(generarDesafio()); }
        }, 1000);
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
            <div className="text-7xl">🤖</div>
            <h2 className="text-3xl font-extrabold text-gray-800">¡Máquina detenida!</h2>
            <div className="bg-orange-50 rounded-2xl px-10 py-6">
                <p className="text-5xl font-black text-orange-500">{correctas}/{TOTAL_RONDAS}</p>
                <p className="text-gray-500 mt-1">correctas</p>
            </div>
            <button onClick={() => window.location.reload()}
                className="bg-orange-500 hover:bg-orange-600 text-white px-8 py-3 rounded-2xl font-bold text-lg shadow-lg transition">
                Jugar de nuevo
            </button>
        </div>
    );

    return (
        <div className="flex flex-col gap-5">
            {/* HUD */}
            <div className="flex justify-between items-center bg-orange-50 rounded-2xl px-5 py-3">
                <span className="text-sm text-orange-700 font-medium">Ronda {ronda}/{TOTAL_RONDAS}</span>
                <span className="text-sm text-green-700 font-medium">✅ {correctas} correctas</span>
            </div>

            {/* Número objetivo */}
            <div className="text-center bg-gradient-to-br from-orange-50 to-yellow-50 rounded-2xl py-6 shadow-inner">
                <p className="text-gray-500 text-sm mb-1">Representá el número</p>
                <p className="text-7xl font-black text-orange-600">{desafio.total}</p>
                <div className="flex justify-center gap-6 mt-3 text-sm text-gray-500">
                    <span>🔴 {desafio.decenas} decena{desafio.decenas !== 1 ? 's' : ''}</span>
                    <span>🔵 {desafio.unidades} unidad{desafio.unidades !== 1 ? 'es' : ''}</span>
                </div>
            </div>

            {/* Máquina: seleccionar barras y cubos */}
            <div className="grid grid-cols-2 gap-4">
                {/* Decenas (barras rojas) */}
                <div className="bg-red-50 rounded-2xl p-4">
                    <p className="text-center text-red-700 font-bold text-sm mb-3">
                        Decenas: <span className="text-2xl">{barras}</span>
                    </p>
                    <div className="flex flex-wrap gap-2 justify-center min-h-[80px]">
                        {Array.from({ length: Math.min(barras + 3, 9) }).map((_, i) => (
                            <Barra key={i} activa={i < barras} onClick={() => setBarras(i < barras ? i : i + 1)} />
                        ))}
                    </div>
                    <div className="flex gap-2 mt-3 justify-center">
                        <button onClick={() => setBarras(b => Math.max(0, b - 1))}
                            className="w-9 h-9 rounded-lg bg-red-200 hover:bg-red-300 font-bold text-red-800 transition">−</button>
                        <button onClick={() => setBarras(b => Math.min(9, b + 1))}
                            className="w-9 h-9 rounded-lg bg-red-400 hover:bg-red-500 font-bold text-white transition">+</button>
                    </div>
                </div>

                {/* Unidades (cubos azules) */}
                <div className="bg-blue-50 rounded-2xl p-4">
                    <p className="text-center text-blue-700 font-bold text-sm mb-3">
                        Unidades: <span className="text-2xl">{cubos}</span>
                    </p>
                    <div className="flex flex-wrap gap-2 justify-center min-h-[80px] items-center">
                        {Array.from({ length: 10 }).map((_, i) => (
                            <Cubo key={i} activo={i < cubos} onClick={() => setCubos(i < cubos ? i : i + 1)} />
                        ))}
                    </div>
                    <div className="flex gap-2 mt-3 justify-center">
                        <button onClick={() => setCubos(c => Math.max(0, c - 1))}
                            className="w-9 h-9 rounded-lg bg-blue-200 hover:bg-blue-300 font-bold text-blue-800 transition">−</button>
                        <button onClick={() => setCubos(c => Math.min(9, c + 1))}
                            className="w-9 h-9 rounded-lg bg-blue-400 hover:bg-blue-500 font-bold text-white transition">+</button>
                    </div>
                </div>
            </div>

            {/* Total actual */}
            <div className={`text-center rounded-xl py-3 font-bold text-lg
                ${valorActual === desafio.total ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-600'}`}>
                Total actual: {valorActual}
                {valorActual === desafio.total && ' ✅'}
            </div>

            {feedback && (
                <div className={`text-center text-xl font-bold py-2 rounded-xl
                    ${feedback === 'ok' ? 'text-green-600 bg-green-50' : 'text-red-500 bg-red-50'}`}>
                    {feedback === 'ok' ? '✅ ¡Perfecto! La máquina aprueba.' : '❌ Intentá de nuevo.'}
                </div>
            )}

            <button onClick={verificar}
                disabled={!!feedback}
                className="bg-orange-500 hover:bg-orange-600 disabled:opacity-40 text-white py-4 rounded-2xl font-bold text-xl shadow-lg transition">
                ✔ Confirmar
            </button>
        </div>
    );
}
