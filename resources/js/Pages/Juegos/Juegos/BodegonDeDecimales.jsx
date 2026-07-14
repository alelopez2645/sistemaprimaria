// ─────────────────────────────────────────────────────────────────────────────
// BODEGÓN DE DECIMALES — 5° grado
// ─────────────────────────────────────────────────────────────────────────────
import { useState } from 'react';
import axios from 'axios';

const PRODUCTOS_BODEGON = [
    { nombre: 'Pan',        emoji: '🍞', precio: 2.50  },
    { nombre: 'Leche',      emoji: '🥛', precio: 1.75  },
    { nombre: 'Queso',      emoji: '🧀', precio: 4.20  },
    { nombre: 'Tomate',     emoji: '🍅', precio: 0.90  },
    { nombre: 'Manzana',    emoji: '🍎', precio: 1.30  },
    { nombre: 'Manteca',    emoji: '🧈', precio: 3.60  },
    { nombre: 'Yerba',      emoji: '🌿', precio: 5.10  },
    { nombre: 'Aceite',     emoji: '🫒', precio: 6.80  },
];

const BILLETES_DEC = [
    { valor: 0.10, label: '$0,10' },
    { valor: 0.25, label: '$0,25' },
    { valor: 0.50, label: '$0,50' },
    { valor: 1.00, label: '$1'    },
    { valor: 2.00, label: '$2'    },
    { valor: 5.00, label: '$5'    },
    { valor: 10.00,label: '$10'   },
];

const TOTAL_COMPRAS = 8;

function elegirProductos() {
    const shuffled = [...PRODUCTOS_BODEGON].sort(() => Math.random() - 0.5);
    const cant = Math.floor(Math.random() * 3) + 2; // 2-4 items
    const items = shuffled.slice(0, cant).map(p => ({ ...p, cantidad: Math.floor(Math.random() * 3) + 1 }));
    const total = items.reduce((s, i) => s + +(i.precio * i.cantidad).toFixed(2), 0);
    const pago  = Math.ceil(total / 5) * 5; // pago al multiplo de 5 más cercano
    return { items, total: +total.toFixed(2), pago, vuelto: +(pago - total).toFixed(2) };
}

export function BodegonDeDecimales({ alumno, juego }) {
    const [compra, setCompra]       = useState(elegirProductos);
    const [numCompra, setNumCompra] = useState(1);
    const [sel, setSel]             = useState([]);
    const [feedback, setFeedback]   = useState(null);
    const [correctas, setCorrectas] = useState(0);
    const [terminado, setTerminado] = useState(false);
    const [inicio] = useState(Date.now());

    const totalSel = +sel.reduce((s, v) => s + v, 0).toFixed(2);

    const agregar = (v) => setSel(s => [...s, v]);
    const quitar  = () => setSel(s => s.slice(0, -1));

    const verificar = () => {
        const ok = Math.abs(totalSel - compra.vuelto) < 0.01;
        setFeedback(ok ? 'ok' : 'error');
        if (ok) setCorrectas(c => c + 1);
        setTimeout(() => {
            setSel([]); setFeedback(null);
            if (numCompra >= TOTAL_COMPRAS) finalizar(ok);
            else { setNumCompra(n => n + 1); setCompra(elegirProductos()); }
        }, 1000);
    };

    const finalizar = async (ultimaOk) => {
        setTerminado(true);
        const c = correctas + (ultimaOk ? 1 : 0);
        const seg = Math.floor((Date.now() - inicio) / 1000);
        await axios.post(route('juegos.progreso.store'), {
            alumno_id: alumno.id, juego_id: juego.id,
            puntaje: c * 10, tiempo_segundos: seg,
            respuestas_correctas: c, respuestas_totales: TOTAL_COMPRAS,
        }).catch(() => {});
    };

    if (terminado) return (
        <div className="flex flex-col items-center gap-6 py-12 text-center">
            <div className="text-7xl">🏪</div>
            <h2 className="text-3xl font-extrabold">¡Bodegón cerrado!</h2>
            <div className="bg-amber-50 rounded-2xl px-10 py-6">
                <p className="text-5xl font-black text-amber-600">{correctas}/{TOTAL_COMPRAS}</p>
                <p className="text-gray-500 mt-1">vueltos exactos</p>
            </div>
            <button onClick={() => window.location.reload()} className="bg-amber-500 hover:bg-amber-600 text-white px-8 py-3 rounded-2xl font-bold shadow-lg transition">
                Abrir de nuevo
            </button>
        </div>
    );

    return (
        <div className="flex flex-col gap-4">
            <div className="flex justify-between bg-amber-50 rounded-2xl px-5 py-3">
                <span className="text-sm text-amber-700 font-medium">Compra {numCompra}/{TOTAL_COMPRAS}</span>
                <span className="text-sm text-green-700 font-medium">✅ {correctas} correctas</span>
            </div>

            <div className="bg-white border-2 border-dashed border-amber-200 rounded-2xl p-4">
                <p className="text-xs text-amber-400 font-mono mb-2">TICKET DE COMPRA</p>
                {compra.items.map((item, i) => (
                    <div key={i} className="flex justify-between text-sm py-1 border-b border-gray-100">
                        <span>{item.emoji} {item.nombre} x{item.cantidad}</span>
                        <span className="font-mono">${(item.precio * item.cantidad).toFixed(2)}</span>
                    </div>
                ))}
                <div className="flex justify-between font-bold mt-2">
                    <span>TOTAL</span><span className="font-mono">${compra.total.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-blue-600">
                    <span>PAGA CON</span><span className="font-mono">${compra.pago.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-xl font-black text-amber-600 mt-1">
                    <span>VUELTO</span><span className="font-mono">${compra.vuelto.toFixed(2)}</span>
                </div>
            </div>

            <div className="flex flex-wrap gap-2">
                {BILLETES_DEC.map((b, i) => (
                    <button key={i} onClick={() => agregar(b.valor)} disabled={!!feedback}
                        className="px-3 py-2 rounded-xl border-2 border-amber-300 bg-amber-50 font-bold text-amber-800 hover:bg-amber-200 transition text-sm disabled:opacity-40">
                        {b.label}
                    </button>
                ))}
            </div>

            <div className={`bg-gray-50 rounded-xl p-3 text-center font-bold text-lg
                ${Math.abs(totalSel - compra.vuelto) < 0.01 ? 'bg-green-50 text-green-700' :
                  totalSel > compra.vuelto ? 'bg-red-50 text-red-600' : 'text-gray-700'}`}>
                Dado: ${totalSel.toFixed(2)}
                {Math.abs(totalSel - compra.vuelto) < 0.01 && ' ✅'}
            </div>

            {feedback && (
                <div className={`text-center text-xl font-bold py-2 rounded-xl
                    ${feedback === 'ok' ? 'text-green-600 bg-green-50' : 'text-red-500 bg-red-50'}`}>
                    {feedback === 'ok' ? '✅ ¡Vuelto exacto!' : `❌ Eran $${compra.vuelto.toFixed(2)}`}
                </div>
            )}
            <div className="flex gap-3">
                <button onClick={quitar} disabled={!sel.length || !!feedback}
                    className="flex-1 bg-gray-200 hover:bg-gray-300 disabled:opacity-40 text-gray-700 py-3 rounded-2xl font-bold transition">↩</button>
                <button onClick={verificar} disabled={totalSel === 0 || !!feedback}
                    className="flex-2 bg-amber-500 hover:bg-amber-600 disabled:opacity-40 text-white px-8 py-3 rounded-2xl font-bold shadow-lg transition">
                    ✔ Dar vuelto
                </button>
            </div>
        </div>
    );
}

export default BodegonDeDecimales;
