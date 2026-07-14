import { useState, useEffect } from 'react';
import axios from 'axios';

// Tablero 5x5 con los productos de factores 2-6
const FACTORES = [2, 3, 4, 5, 6];
function generarTablero() {
    const celdas = [];
    for (const a of FACTORES) for (const b of FACTORES) celdas.push(a * b);
    return [...new Set(celdas)].sort((a, b) => a - b);
}
const TABLERO = generarTablero(); // productos únicos ordenados

// IA simple: elige aleatoriamente con 60% chance de acertar
function turnoIA(factoresRestantes) {
    const [a, b] = factoresRestantes[Math.floor(Math.random() * factoresRestantes.length)];
    return { a, b };
}

const TOTAL_RONDAS = 12;

export default function GatoMultiplicador({ alumno, juego }) {
    const [tablero, setTablero]     = useState(() => TABLERO.map(v => ({ valor: v, dueno: null })));
    const [factoresDisp, setFactores] = useState(() => {
        // Todos los pares de factores
        const pares = [];
        for (const a of FACTORES) for (const b of FACTORES) pares.push([a, b]);
        return pares;
    });
    const [selA, setSelA]           = useState(null);
    const [selB, setSelB]           = useState(null);
    const [turno, setTurno]         = useState('jugador'); // 'jugador' | 'ia'
    const [ronda, setRonda]         = useState(0);
    const [feedback, setFeedback]   = useState(null);
    const [terminado, setTerminado] = useState(false);
    const [inicio] = useState(Date.now());

    const puntosJugador = tablero.filter(c => c.dueno === 'jugador').length;
    const puntosIA      = tablero.filter(c => c.dueno === 'ia').length;

    const marcarCelda = (producto, dueno) => {
        setTablero(t => t.map(c => c.valor === producto && !c.dueno ? { ...c, dueno } : c));
    };

    const jugarTurno = () => {
        if (!selA || !selB) return;
        const producto = selA * selB;
        const libre    = tablero.find(c => c.valor === producto && !c.dueno);
        if (libre) {
            marcarCelda(producto, 'jugador');
            setFeedback('ok');
        } else {
            setFeedback('ocupado');
        }
        setSelA(null); setSelB(null);
        const nr = ronda + 1;
        setRonda(nr);
        if (nr >= TOTAL_RONDAS) { setTimeout(() => finalizar(), 800); return; }

        setTimeout(() => {
            setFeedback(null);
            setTurno('ia');
        }, 700);
    };

    // Turno IA
    useEffect(() => {
        if (turno !== 'ia' || terminado) return;
        const timer = setTimeout(() => {
            // Buscar celda libre
            const libres = tablero.filter(c => !c.dueno);
            if (libres.length > 0) {
                const target = libres[Math.floor(Math.random() * libres.length)];
                marcarCelda(target.valor, 'ia');
            }
            setTurno('jugador');
        }, 900);
        return () => clearTimeout(timer);
    }, [turno]);

    const finalizar = async () => {
        setTerminado(true);
        const pj = tablero.filter(c => c.dueno === 'jugador').length;
        const seg = Math.floor((Date.now() - inicio) / 1000);
        await axios.post(route('juegos.progreso.store'), {
            alumno_id: alumno.id, juego_id: juego.id,
            puntaje: pj * 10, tiempo_segundos: seg,
            respuestas_correctas: pj, respuestas_totales: TOTAL_RONDAS,
        }).catch(() => {});
    };

    if (terminado) {
        const ganador = puntosJugador > puntosIA ? '¡Ganaste! 🎉' : puntosJugador === puntosIA ? '¡Empate!' : 'Ganó el gato 😼';
        return (
            <div className="flex flex-col items-center gap-6 py-12 text-center">
                <div className="text-7xl">🐱</div>
                <h2 className="text-3xl font-extrabold text-gray-800">{ganador}</h2>
                <div className="flex gap-4">
                    <div className="bg-blue-50 rounded-2xl px-8 py-4">
                        <p className="text-4xl font-black text-blue-600">{puntosJugador}</p>
                        <p className="text-sm text-gray-500">tus fichas</p>
                    </div>
                    <div className="bg-orange-50 rounded-2xl px-8 py-4">
                        <p className="text-4xl font-black text-orange-500">{puntosIA}</p>
                        <p className="text-sm text-gray-500">fichas del gato</p>
                    </div>
                </div>
                <button onClick={() => window.location.reload()}
                    className="bg-blue-600 hover:bg-blue-700 text-white px-8 py-3 rounded-2xl font-bold text-lg shadow-lg transition">
                    Revancha
                </button>
            </div>
        );
    }

    return (
        <div className="flex flex-col gap-5">
            {/* HUD */}
            <div className="flex justify-between items-center rounded-2xl px-5 py-3 bg-gray-50">
                <div className="text-center">
                    <p className="text-2xl font-black text-blue-600">{puntosJugador}</p>
                    <p className="text-xs text-gray-400">Vos 🧑</p>
                </div>
                <div className={`text-sm font-bold px-4 py-1 rounded-full
                    ${turno === 'jugador' ? 'bg-blue-100 text-blue-700' : 'bg-orange-100 text-orange-700'}`}>
                    {turno === 'jugador' ? '👆 Tu turno' : '😼 Turno del gato'}
                </div>
                <div className="text-center">
                    <p className="text-2xl font-black text-orange-500">{puntosIA}</p>
                    <p className="text-xs text-gray-400">Gato 😼</p>
                </div>
            </div>

            {/* Tablero */}
            <div className="grid grid-cols-5 gap-2">
                {tablero.map((celda, i) => (
                    <div key={i}
                        className={`h-12 rounded-xl flex items-center justify-center text-sm font-bold border-2 transition
                            ${celda.dueno === 'jugador' ? 'bg-blue-400 border-blue-600 text-white' :
                              celda.dueno === 'ia' ? 'bg-orange-400 border-orange-600 text-white' :
                              'bg-white border-gray-200 text-gray-600'}`}>
                        {celda.valor}
                    </div>
                ))}
            </div>

            {/* Selectores de factores */}
            {turno === 'jugador' && (
                <div className="grid grid-cols-2 gap-4">
                    <div>
                        <p className="text-xs text-gray-400 mb-1 text-center">Factor A</p>
                        <div className="flex flex-wrap gap-2 justify-center">
                            {FACTORES.map(f => (
                                <button key={f} onClick={() => setSelA(f)}
                                    className={`w-10 h-10 rounded-xl font-bold border-2 transition
                                        ${selA === f ? 'bg-blue-500 border-blue-700 text-white' :
                                          'bg-white border-gray-200 hover:border-blue-300'}`}>
                                    {f}
                                </button>
                            ))}
                        </div>
                    </div>
                    <div>
                        <p className="text-xs text-gray-400 mb-1 text-center">Factor B</p>
                        <div className="flex flex-wrap gap-2 justify-center">
                            {FACTORES.map(f => (
                                <button key={f} onClick={() => setSelB(f)}
                                    className={`w-10 h-10 rounded-xl font-bold border-2 transition
                                        ${selB === f ? 'bg-blue-500 border-blue-700 text-white' :
                                          'bg-white border-gray-200 hover:border-blue-300'}`}>
                                    {f}
                                </button>
                            ))}
                        </div>
                    </div>
                </div>
            )}

            {selA && selB && (
                <div className="text-center text-lg font-bold text-gray-700">
                    {selA} × {selB} = <span className="text-2xl text-blue-600">{selA * selB}</span>
                </div>
            )}

            {feedback === 'ocupado' && (
                <p className="text-center text-orange-500 font-bold">Esa casilla ya está ocupada, elegí otro par.</p>
            )}

            {turno === 'jugador' && (
                <button onClick={jugarTurno} disabled={!selA || !selB}
                    className="bg-blue-600 hover:bg-blue-700 disabled:opacity-40 text-white py-3 rounded-2xl font-bold text-lg shadow-lg transition">
                    ♟ Colocar ficha
                </button>
            )}

            {turno === 'ia' && (
                <p className="text-center text-gray-400 animate-pulse">El gato está pensando... 😼</p>
            )}
        </div>
    );
}
