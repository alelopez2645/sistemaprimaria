import { useState } from 'react';
import axios from 'axios';

// Palitos: Azul=1(U), Rojo=10(D), Verde=100(C), Dorado=1000(UM)
const PALITOS = [
    { label: 'U',  valor: 1,    color: 'bg-blue-400 border-blue-600',   emoji: '🔵', nombre: 'Unidad'   },
    { label: 'D',  valor: 10,   color: 'bg-red-400 border-red-600',     emoji: '🔴', nombre: 'Decena'   },
    { label: 'C',  valor: 100,  color: 'bg-green-400 border-green-600', emoji: '🟢', nombre: 'Centena'  },
    { label: 'UM', valor: 1000, color: 'bg-yellow-400 border-yellow-600',emoji: '🟡', nombre: 'Unidad de Mil' },
];

const TOTAL_RONDAS = 10;

function generarDesafio() {
    const nivel = Math.random();
    let num;
    if (nivel < 0.3)      num = Math.floor(Math.random() * 99) + 1;    // 1-99
    else if (nivel < 0.7) num = Math.floor(Math.random() * 999) + 100; // 100-999
    else                  num = Math.floor(Math.random() * 9000) + 1000; // 1000-9999

    // Descomponer
    const um = Math.floor(num / 1000);
    const c  = Math.floor((num % 1000) / 100);
    const d  = Math.floor((num % 100) / 10);
    const u  = num % 10;
    return { num, descomposicion: { um, c, d, u } };
}

export default function TesoroDePalitos({ alumno, juego }) {
    const [ronda, setRonda]         = useState(1);
    const [desafio, setDesafio]     = useState(generarDesafio);
    const [selec, setSelec]         = useState({ um: 0, c: 0, d: 0, u: 0 });
    const [feedback, setFeedback]   = useState(null);
    const [correctas, setCorrectas] = useState(0);
    const [terminado, setTerminado] = useState(false);
    const [inicio] = useState(Date.now());

    const totalActual = selec.um * 1000 + selec.c * 100 + selec.d * 10 + selec.u;

    const cambiar = (key, delta) => {
        setSelec(s => ({ ...s, [key]: Math.max(0, Math.min(9, s[key] + delta)) }));
    };

    const verificar = () => {
        const { um, c, d, u } = desafio.descomposicion;
        const ok = selec.um === um && selec.c === c && selec.d === d && selec.u === u;
        setFeedback(ok ? 'ok' : 'error');
        if (ok) setCorrectas(ct => ct + 1);
        setTimeout(() => {
            setFeedback(null);
            setSelec({ um: 0, c: 0, d: 0, u: 0 });
            if (ronda >= TOTAL_RONDAS) finalizar(ok);
            else { setRonda(r => r + 1); setDesafio(generarDesafio()); }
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
            <div className="text-7xl">💰</div>
            <h2 className="text-3xl font-extrabold text-gray-800">¡Tesoro encontrado!</h2>
            <div className="bg-yellow-50 rounded-2xl px-10 py-6">
                <p className="text-5xl font-black text-yellow-600">{correctas}/{TOTAL_RONDAS}</p>
                <p className="text-gray-500 mt-1">cofres abiertos</p>
            </div>
            <button onClick={() => window.location.reload()}
                className="bg-yellow-500 hover:bg-yellow-600 text-white px-8 py-3 rounded-2xl font-bold text-lg shadow-lg transition">
                Buscar más tesoros
            </button>
        </div>
    );

    const { descomposicion: dec } = desafio;

    return (
        <div className="flex flex-col gap-5">
            {/* HUD */}
            <div className="flex justify-between bg-yellow-50 rounded-2xl px-5 py-3">
                <span className="text-sm text-yellow-700 font-medium">Ronda {ronda}/{TOTAL_RONDAS}</span>
                <span className="text-sm text-green-700 font-medium">✅ {correctas} correctas</span>
            </div>

            {/* Número a descomponer */}
            <div className="bg-gradient-to-br from-yellow-50 to-orange-50 rounded-2xl py-6 text-center shadow-inner">
                <p className="text-gray-500 text-sm mb-1">Descomponer el número del cofre</p>
                <p className="text-6xl font-black text-yellow-700">{desafio.num}</p>
                <p className="text-gray-400 text-sm mt-2">
                    Pista: {dec.um > 0 ? `${dec.um} UM ` : ''}{dec.c > 0 ? `${dec.c} C ` : ''}{dec.d > 0 ? `${dec.d} D ` : ''}{dec.u > 0 ? `${dec.u} U` : ''}
                </p>
            </div>

            {/* Palitos selectores */}
            <div className="grid grid-cols-2 gap-3">
                {[
                    { key: 'um', palito: PALITOS[3] },
                    { key: 'c',  palito: PALITOS[2] },
                    { key: 'd',  palito: PALITOS[1] },
                    { key: 'u',  palito: PALITOS[0] },
                ].map(({ key, palito }) => (
                    <div key={key} className={`rounded-2xl p-4 border-2 ${palito.color.replace('bg-', 'border-').replace('border-', 'border-').split(' ')[1]} bg-white`}>
                        <div className="flex items-center gap-2 mb-2">
                            <span className="text-xl">{palito.emoji}</span>
                            <span className="font-bold text-gray-700 text-sm">{palito.nombre}</span>
                            <span className="text-xs text-gray-400">(×{palito.valor})</span>
                        </div>
                        <div className="flex items-center gap-3 justify-center">
                            <button onClick={() => cambiar(key, -1)} disabled={selec[key] === 0}
                                className="w-9 h-9 rounded-xl bg-gray-100 hover:bg-gray-200 disabled:opacity-30 font-bold text-gray-700 transition">
                                −
                            </button>
                            <span className="text-3xl font-black text-gray-800 w-8 text-center">{selec[key]}</span>
                            <button onClick={() => cambiar(key, 1)} disabled={selec[key] === 9}
                                className="w-9 h-9 rounded-xl bg-gray-100 hover:bg-gray-200 disabled:opacity-30 font-bold text-gray-700 transition">
                                +
                            </button>
                        </div>
                    </div>
                ))}
            </div>

            {/* Total */}
            <div className={`text-center font-bold text-lg py-3 rounded-xl transition
                ${totalActual === desafio.num ? 'bg-green-100 text-green-700' :
                  totalActual > desafio.num   ? 'bg-red-100 text-red-600'    : 'bg-gray-100 text-gray-600'}`}>
                Total: {totalActual} {totalActual === desafio.num ? '✅' : ''}
            </div>

            {feedback && (
                <div className={`text-center text-xl font-bold py-2 rounded-xl
                    ${feedback === 'ok' ? 'text-green-600 bg-green-50' : 'text-red-500 bg-red-50'}`}>
                    {feedback === 'ok' ? '✅ ¡Cofre abierto!' : `❌ Eran: ${dec.um} UM + ${dec.c} C + ${dec.d} D + ${dec.u} U`}
                </div>
            )}

            <button onClick={verificar} disabled={!!feedback}
                className="bg-yellow-500 hover:bg-yellow-600 disabled:opacity-40 text-white py-4 rounded-2xl font-bold text-xl shadow-lg transition">
                🔑 Abrir cofre
            </button>
        </div>
    );
}
