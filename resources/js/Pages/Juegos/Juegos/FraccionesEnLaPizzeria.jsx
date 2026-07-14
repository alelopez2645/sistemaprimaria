import { useState } from 'react';
import axios from 'axios';

const PEDIDOS = [
    { fraccion: '1/2',  numerador: 1, denominador: 2, texto: 'la mitad' },
    { fraccion: '1/4',  numerador: 1, denominador: 4, texto: 'un cuarto' },
    { fraccion: '3/4',  numerador: 3, denominador: 4, texto: 'tres cuartos' },
    { fraccion: '1/3',  numerador: 1, denominador: 3, texto: 'un tercio' },
    { fraccion: '2/3',  numerador: 2, denominador: 3, texto: 'dos tercios' },
    { fraccion: '1/8',  numerador: 1, denominador: 8, texto: 'un octavo' },
    { fraccion: '3/8',  numerador: 3, denominador: 8, texto: 'tres octavos' },
    { fraccion: '5/8',  numerador: 5, denominador: 8, texto: 'cinco octavos' },
];

const TOTAL_PEDIDOS = 10;
const COLORES_PORCION = ['#f87171','#fb923c','#fbbf24','#34d399','#60a5fa','#818cf8','#e879f9','#f472b6'];

// Pizza SVG dividida en N porciones, con las seleccionadas resaltadas
function Pizza({ porciones, seleccionadas, onClick }) {
    const cx = 100, cy = 100, r = 90;
    const paths = [];
    for (let i = 0; i < porciones; i++) {
        const a1 = (i / porciones) * 2 * Math.PI - Math.PI / 2;
        const a2 = ((i + 1) / porciones) * 2 * Math.PI - Math.PI / 2;
        const x1 = cx + r * Math.cos(a1), y1 = cy + r * Math.sin(a1);
        const x2 = cx + r * Math.cos(a2), y2 = cy + r * Math.sin(a2);
        const large = porciones === 2 ? 1 : 0;
        paths.push({ i, d: `M${cx},${cy} L${x1},${y1} A${r},${r} 0 ${large} 1 ${x2},${y2} Z` });
    }
    return (
        <svg width={200} height={200} viewBox="0 0 200 200" className="cursor-pointer select-none">
            {/* Queso base */}
            <circle cx={cx} cy={cy} r={r} fill="#fef3c7" stroke="#d97706" strokeWidth={2} />
            {paths.map(({ i, d }) => (
                <g key={i} onClick={() => onClick(i)}>
                    <path d={d}
                        fill={seleccionadas.has(i) ? COLORES_PORCION[i % COLORES_PORCION.length] : 'transparent'}
                        stroke="#d97706" strokeWidth={2}
                        className="transition-all duration-200"
                        opacity={seleccionadas.has(i) ? 0.8 : 0.2}
                    />
                    {/* Hover invisible */}
                    <path d={d} fill="transparent" className="hover:fill-amber-100 hover:opacity-40" />
                </g>
            ))}
            {/* Borde */}
            <circle cx={cx} cy={cy} r={r} fill="none" stroke="#92400e" strokeWidth={3} />
            {/* Centro */}
            <circle cx={cx} cy={cy} r={4} fill="#92400e" />
        </svg>
    );
}

export default function FraccionesEnLaPizzeria({ alumno, juego }) {
    const [pedidoIdx, setPedidoIdx]   = useState(() => Math.floor(Math.random() * PEDIDOS.length));
    const [seleccionadas, setSel]     = useState(new Set());
    const [numPedidos, setNumPedidos] = useState(1);
    const [feedback, setFeedback]     = useState(null);
    const [correctas, setCorrectas]   = useState(0);
    const [terminado, setTerminado]   = useState(false);
    const [inicio] = useState(Date.now());

    const pedido = PEDIDOS[pedidoIdx];
    const porciones = pedido.denominador;

    const togglePorcion = (i) => {
        setSel(s => {
            const n = new Set(s);
            n.has(i) ? n.delete(i) : n.add(i);
            return n;
        });
    };

    const verificar = () => {
        const ok = seleccionadas.size === pedido.numerador;
        setFeedback(ok ? 'ok' : 'error');
        if (ok) setCorrectas(c => c + 1);
        setTimeout(() => {
            setSel(new Set());
            setFeedback(null);
            if (numPedidos >= TOTAL_PEDIDOS) finalizar(ok);
            else {
                setNumPedidos(n => n + 1);
                setPedidoIdx(Math.floor(Math.random() * PEDIDOS.length));
            }
        }, 1000);
    };

    const finalizar = async (ultimaOk) => {
        setTerminado(true);
        const c = correctas + (ultimaOk ? 1 : 0);
        const seg = Math.floor((Date.now() - inicio) / 1000);
        await axios.post(route('juegos.progreso.store'), {
            alumno_id: alumno.id, juego_id: juego.id,
            puntaje: c * 10, tiempo_segundos: seg,
            respuestas_correctas: c, respuestas_totales: TOTAL_PEDIDOS,
        }).catch(() => {});
    };

    if (terminado) return (
        <div className="flex flex-col items-center gap-6 py-12 text-center">
            <div className="text-7xl">🍕</div>
            <h2 className="text-3xl font-extrabold text-gray-800">¡Pizzería cerrada!</h2>
            <div className="bg-orange-50 rounded-2xl px-10 py-6">
                <p className="text-5xl font-black text-orange-600">{correctas}/{TOTAL_PEDIDOS}</p>
                <p className="text-gray-500 mt-1">pedidos correctos</p>
            </div>
            <button onClick={() => window.location.reload()}
                className="bg-orange-500 hover:bg-orange-600 text-white px-8 py-3 rounded-2xl font-bold text-lg shadow-lg transition">
                Abrir de nuevo
            </button>
        </div>
    );

    return (
        <div className="flex flex-col gap-5">
            {/* HUD */}
            <div className="flex justify-between bg-orange-50 rounded-2xl px-5 py-3">
                <span className="text-sm text-orange-700 font-medium">Pedido {numPedidos}/{TOTAL_PEDIDOS}</span>
                <span className="text-sm text-green-700 font-medium">✅ {correctas} correctos</span>
            </div>

            {/* Ticket del cliente */}
            <div className="bg-white border-2 border-dashed border-orange-200 rounded-2xl p-4 text-center">
                <p className="text-orange-400 text-xs font-mono mb-1">🍕 PEDIDO DEL CLIENTE</p>
                <p className="text-xl font-bold text-gray-800">
                    Quiero <span className="text-orange-600">{pedido.texto}</span> de la pizza
                </p>
                <p className="text-4xl font-black text-orange-500 mt-1">{pedido.fraccion}</p>
                <p className="text-gray-400 text-xs mt-1">
                    Tocá {pedido.numerador} porción{pedido.numerador > 1 ? 'es' : ''} de {pedido.denominador}
                </p>
            </div>

            {/* Pizza interactiva */}
            <div className="flex justify-center">
                <Pizza porciones={porciones} seleccionadas={seleccionadas} onClick={togglePorcion} />
            </div>

            {/* Contador de seleccionadas */}
            <div className={`text-center font-bold text-lg py-2 rounded-xl
                ${seleccionadas.size === pedido.numerador ? 'bg-green-100 text-green-700' :
                  seleccionadas.size > pedido.numerador   ? 'bg-red-100 text-red-600' :
                  'bg-gray-100 text-gray-600'}`}>
                Seleccionadas: {seleccionadas.size}/{pedido.numerador}
                {seleccionadas.size === pedido.numerador ? ' ✅' : ''}
            </div>

            {feedback && (
                <div className={`text-center text-xl font-bold py-2 rounded-xl
                    ${feedback === 'ok' ? 'text-green-600 bg-green-50' : 'text-red-500 bg-red-50'}`}>
                    {feedback === 'ok' ? '✅ ¡Pedido perfecto!' : `❌ Necesitabas ${pedido.numerador} porción${pedido.numerador > 1 ? 'es' : ''}`}
                </div>
            )}

            <button onClick={verificar} disabled={seleccionadas.size === 0 || !!feedback}
                className="bg-orange-500 hover:bg-orange-600 disabled:opacity-40 text-white py-4 rounded-2xl font-bold text-xl shadow-lg transition">
                🛎 Entregar pedido
            </button>
        </div>
    );
}
