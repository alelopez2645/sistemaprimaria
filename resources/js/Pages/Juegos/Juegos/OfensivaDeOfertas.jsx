import { useState } from 'react';
import axios from 'axios';

const TOTAL_RONDAS = 10;

function r(min, max) { return Math.floor(Math.random() * (max - min + 1)) + min; }

function generarOferta() {
    const tipo = ['descuento_pct', 'precio_final_pct', 'fraccion_precio', 'comparar_ofertas'][Math.floor(Math.random() * 4)];

    if (tipo === 'descuento_pct') {
        const precio = [100, 120, 150, 200, 250, 80][Math.floor(Math.random() * 6)];
        const desc   = [10, 15, 20, 25, 30, 50][Math.floor(Math.random() * 6)];
        const correcto = precio - (precio * desc / 100);
        return {
            tipo, correcto,
            enunciado: `Un producto de $${precio} tiene un ${desc}% de descuento. ¿Cuánto pagás?`,
            icono: '🏷️',
        };
    }
    if (tipo === 'precio_final_pct') {
        const base    = [80, 100, 120, 200][Math.floor(Math.random() * 4)];
        const aumento = [10, 20, 25, 50][Math.floor(Math.random() * 4)];
        const correcto = base + (base * aumento / 100);
        return {
            tipo, correcto,
            enunciado: `Un artículo costaba $${base} y aumentó un ${aumento}%. ¿Cuánto cuesta ahora?`,
            icono: '📈',
        };
    }
    if (tipo === 'fraccion_precio') {
        const total = [120, 180, 240, 300][Math.floor(Math.random() * 4)];
        const fracs = [[1,4],[1,3],[3,4],[2,3],[1,6]];
        const [n, d] = fracs[Math.floor(Math.random() * fracs.length)];
        const correcto = (total * n) / d;
        return {
            tipo, correcto,
            enunciado: `Pagaste $${total}. ¿Cuánto es ${n}/${d} de ese precio?`,
            icono: '🍕',
        };
    }
    // comparar ofertas
    const precio  = [200, 300, 400, 500][Math.floor(Math.random() * 4)];
    const descA   = [20, 25, 30][Math.floor(Math.random() * 3)];
    const descB   = [15, 10, 35][Math.floor(Math.random() * 3)];
    const finalA  = precio - precio * descA / 100;
    const finalB  = precio - precio * descB / 100;
    const correcto = Math.min(finalA, finalB);
    const ofertaGanadora = finalA < finalB ? `Oferta A (${descA}% off)` : `Oferta B (${descB}% off)`;
    return {
        tipo, correcto,
        enunciado: `Producto $${precio}. Oferta A: ${descA}% off. Oferta B: ${descB}% off. ¿Cuál es el menor precio?`,
        icono: '⚖️',
        detalle: `${ofertaGanadora} → $${correcto}`,
    };
}

function generarOpciones(correcto) {
    const set = new Set([correcto]);
    while (set.size < 4) {
        const offs = [-30, -20, -10, 10, 20, 30, 15, -15, -25, 25];
        const v = correcto + offs[Math.floor(Math.random() * offs.length)];
        if (v > 0) set.add(v);
    }
    return [...set].sort(() => Math.random() - 0.5);
}

export default function OfensivaDeOfertas({ alumno, juego }) {
    const [ronda, setRonda]         = useState(1);
    const [oferta, setOferta]       = useState(generarOferta);
    const [opciones, setOpciones]   = useState(() => { const o = generarOferta(); return generarOpciones(o.correcto); });
    const [feedback, setFeedback]   = useState(null);
    const [correctas, setCorrectas] = useState(0);
    const [terminado, setTerminado] = useState(false);
    const [inicio] = useState(Date.now());

    const elegir = (op) => {
        if (feedback) return;
        const ok = op === oferta.correcto;
        setFeedback(ok ? 'ok' : 'error');
        if (ok) setCorrectas(c => c + 1);
        setTimeout(() => {
            setFeedback(null);
            if (ronda >= TOTAL_RONDAS) finalizar(ok);
            else {
                const no = generarOferta();
                setOferta(no);
                setOpciones(generarOpciones(no.correcto));
                setRonda(r => r + 1);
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
            respuestas_correctas: c, respuestas_totales: TOTAL_RONDAS,
        }).catch(() => {});
    };

    if (terminado) return (
        <div className="flex flex-col items-center gap-6 py-12 text-center">
            <div className="text-7xl">🛍️</div>
            <h2 className="text-3xl font-extrabold text-gray-800">¡Shopping terminado!</h2>
            <div className="bg-pink-50 rounded-2xl px-10 py-6">
                <p className="text-5xl font-black text-pink-600">{correctas}/{TOTAL_RONDAS}</p>
                <p className="text-gray-500 mt-1">mejores ofertas encontradas</p>
            </div>
            <button onClick={() => window.location.reload()} className="bg-pink-500 hover:bg-pink-600 text-white px-8 py-3 rounded-2xl font-bold shadow-lg transition">
                Ir de compras de nuevo
            </button>
        </div>
    );

    return (
        <div className="flex flex-col gap-5">
            <div className="flex justify-between bg-pink-50 rounded-2xl px-5 py-3">
                <span className="text-sm text-pink-700 font-medium">Oferta {ronda}/{TOTAL_RONDAS}</span>
                <span className="text-sm text-green-700 font-medium">✅ {correctas} correctas</span>
            </div>

            <div className={`bg-white border-2 rounded-2xl p-5 shadow-sm transition
                ${feedback === 'ok' ? 'border-green-400' : feedback === 'error' ? 'border-red-400' : 'border-pink-100'}`}>
                <div className="flex items-center gap-2 mb-3">
                    <span className="text-3xl">{oferta.icono}</span>
                    <span className={`text-xs font-bold uppercase tracking-widest px-2 py-1 rounded-full
                        ${oferta.tipo === 'descuento_pct' ? 'bg-red-100 text-red-700' :
                          oferta.tipo === 'precio_final_pct' ? 'bg-orange-100 text-orange-700' :
                          oferta.tipo === 'fraccion_precio' ? 'bg-blue-100 text-blue-700' :
                          'bg-purple-100 text-purple-700'}`}>
                        {oferta.tipo === 'descuento_pct' ? '% Descuento' :
                         oferta.tipo === 'precio_final_pct' ? '% Aumento' :
                         oferta.tipo === 'fraccion_precio' ? 'Fracción' : 'Comparar'}
                    </span>
                </div>
                <p className="text-lg font-semibold text-gray-800 leading-snug">{oferta.enunciado}</p>
            </div>

            <div className="grid grid-cols-2 gap-3">
                {opciones.map((op, i) => (
                    <button key={i} onClick={() => elegir(op)}
                        className={`py-5 rounded-2xl text-xl font-bold border-2 transition-all
                            ${feedback && op === oferta.correcto ? 'border-green-400 bg-green-50 text-green-700 scale-105' :
                              feedback === 'error' && op !== oferta.correcto ? 'opacity-30 border-gray-100' :
                              'border-gray-200 bg-white hover:border-pink-400 hover:bg-pink-50 hover:scale-105'}`}>
                        ${op}
                    </button>
                ))}
            </div>

            {feedback && (
                <div className={`text-center text-xl font-bold py-2 rounded-xl
                    ${feedback === 'ok' ? 'text-green-600 bg-green-50' : 'text-red-500 bg-red-50'}`}>
                    {feedback === 'ok'
                        ? '✅ ¡Gran comprador/a!'
                        : `❌ Era $${oferta.correcto}${oferta.detalle ? ` — ${oferta.detalle}` : ''}`}
                </div>
            )}
        </div>
    );
}
