import { useState } from 'react';
import axios from 'axios';

const MONEDAS = [
    { valor: 1,  label: '$1',  color: 'bg-yellow-100 border-yellow-400 text-yellow-800' },
    { valor: 2,  label: '$2',  color: 'bg-yellow-200 border-yellow-500 text-yellow-900' },
    { valor: 5,  label: '$5',  color: 'bg-orange-100 border-orange-400 text-orange-800' },
    { valor: 10, label: '$10', color: 'bg-orange-200 border-orange-500 text-orange-900' },
    { valor: 25, label: '$25', color: 'bg-amber-100 border-amber-400 text-amber-800' },
    { valor: 50, label: '$50', color: 'bg-amber-200 border-amber-500 text-amber-900' },
];

const PRODUCTOS = [
    { nombre: 'Gaseosa',   emoji: '🥤', precio: 15 },
    { nombre: 'Alfajor',   emoji: '🍫', precio: 8  },
    { nombre: 'Chipá',     emoji: '🧆', precio: 12 },
    { nombre: 'Helado',    emoji: '🍦', precio: 20 },
    { nombre: 'Jugo',      emoji: '🧃', precio: 10 },
    { nombre: 'Sandwich',  emoji: '🥪', precio: 25 },
    { nombre: 'Galletitas',emoji: '🍪', precio: 7  },
    { nombre: 'Agua',      emoji: '💧', precio: 5  },
];

const PAGOS = [20, 30, 50]; // cuánto paga el cliente

function generarCompra() {
    const producto = PRODUCTOS[Math.floor(Math.random() * PRODUCTOS.length)];
    const pago     = PAGOS.find(p => p >= producto.precio) ?? 50;
    return { producto, pago, vuelto: pago - producto.precio };
}

const TOTAL_CLIENTES = 10;

export default function KioscoDonaRosa({ alumno, juego }) {
    const [cliente, setCliente]       = useState(1);
    const [compra, setCompra]         = useState(generarCompra);
    const [seleccionadas, setSel]     = useState([]); // array de valores
    const [feedback, setFeedback]     = useState(null);
    const [correctas, setCorrectas]   = useState(0);
    const [terminado, setTerminado]   = useState(false);
    const [inicio] = useState(Date.now());

    const totalSelec = seleccionadas.reduce((a, b) => a + b, 0);

    const agregarMoneda = (valor) => setSel(s => [...s, valor]);
    const quitarUltima  = () => setSel(s => s.slice(0, -1));

    const verificar = () => {
        const ok = totalSelec === compra.vuelto;
        setFeedback(ok ? 'ok' : 'error');
        if (ok) setCorrectas(c => c + 1);
        setTimeout(() => {
            setFeedback(null);
            setSel([]);
            if (cliente >= TOTAL_CLIENTES) finalizar(ok);
            else { setCliente(c => c + 1); setCompra(generarCompra()); }
        }, 1100);
    };

    const finalizar = async (ultimaOk) => {
        setTerminado(true);
        const c = correctas + (ultimaOk ? 1 : 0);
        const seg = Math.floor((Date.now() - Date.now()) / 1000);
        await axios.post(route('juegos.progreso.store'), {
            alumno_id: alumno.id, juego_id: juego.id,
            puntaje: c * 10, tiempo_segundos: 0,
            respuestas_correctas: c, respuestas_totales: TOTAL_CLIENTES,
        }).catch(() => {});
    };

    if (terminado) return (
        <div className="flex flex-col items-center gap-6 py-12 text-center">
            <div className="text-7xl">🏪</div>
            <h2 className="text-3xl font-extrabold text-gray-800">¡Kiosco cerrado!</h2>
            <div className="bg-yellow-50 rounded-2xl px-10 py-6">
                <p className="text-5xl font-black text-yellow-600">{correctas}/{TOTAL_CLIENTES}</p>
                <p className="text-gray-500 mt-1">vueltos correctos</p>
            </div>
            <button onClick={() => window.location.reload()}
                className="bg-yellow-500 hover:bg-yellow-600 text-white px-8 py-3 rounded-2xl font-bold text-lg shadow-lg transition">
                Abrir de nuevo
            </button>
        </div>
    );

    return (
        <div className="flex flex-col gap-5">
            {/* HUD */}
            <div className="flex justify-between bg-yellow-50 rounded-2xl px-5 py-3">
                <span className="text-sm text-yellow-700 font-medium">Cliente {cliente}/{TOTAL_CLIENTES}</span>
                <span className="text-sm text-green-700 font-medium">✅ {correctas} correctos</span>
            </div>

            {/* Ticket */}
            <div className="bg-white border-2 border-dashed border-gray-300 rounded-2xl p-5 text-center shadow-sm">
                <p className="text-gray-400 text-xs font-mono mb-2">KIOSCO DE DOÑA ROSA</p>
                <div className="text-5xl mb-2">{compra.producto.emoji}</div>
                <p className="font-bold text-gray-800 text-lg">{compra.producto.nombre}</p>
                <div className="flex justify-between mt-3 text-sm font-mono text-gray-600">
                    <span>Precio: <strong>${compra.producto.precio}</strong></span>
                    <span>Paga con: <strong>${compra.pago}</strong></span>
                </div>
                <div className="mt-3 text-xl font-black text-orange-600">
                    Vuelto: ${compra.vuelto}
                </div>
            </div>

            {/* Monedas disponibles */}
            <div>
                <p className="text-sm text-gray-500 mb-2 font-medium">Arrastrá las monedas para dar el vuelto exacto:</p>
                <div className="flex flex-wrap gap-3">
                    {MONEDAS.map(m => (
                        <button key={m.valor} onClick={() => agregarMoneda(m.valor)}
                            disabled={totalSelec + m.valor > compra.vuelto + 5 || !!feedback}
                            className={`w-16 h-16 rounded-full border-2 font-bold text-sm shadow-md
                                transition hover:scale-110 active:scale-95 disabled:opacity-40 ${m.color}`}>
                            {m.label}
                        </button>
                    ))}
                </div>
            </div>

            {/* Monedas seleccionadas */}
            <div className="bg-gray-50 rounded-2xl p-4 min-h-[60px] flex flex-wrap gap-2 items-center">
                {seleccionadas.length === 0
                    ? <p className="text-gray-300 text-sm">Las monedas aparecerán acá...</p>
                    : seleccionadas.map((v, i) => (
                        <span key={i} className="bg-amber-200 border border-amber-400 rounded-full px-3 py-1 text-sm font-bold text-amber-900">
                            ${v}
                        </span>
                    ))
                }
            </div>

            {/* Total parcial */}
            <div className={`text-center font-bold text-lg py-2 rounded-xl
                ${totalSelec === compra.vuelto ? 'bg-green-100 text-green-700' :
                  totalSelec > compra.vuelto   ? 'bg-red-100 text-red-600'    : 'bg-gray-100 text-gray-600'}`}>
                Total dado: ${totalSelec}
                {totalSelec > compra.vuelto ? ' (¡demasiado!)' : totalSelec === compra.vuelto ? ' ✅' : ''}
            </div>

            {feedback && (
                <div className={`text-center text-xl font-bold py-2 rounded-xl
                    ${feedback === 'ok' ? 'text-green-600 bg-green-50' : 'text-red-500 bg-red-50'}`}>
                    {feedback === 'ok' ? '✅ ¡Vuelto correcto!' : `❌ Eran $${compra.vuelto}`}
                </div>
            )}

            <div className="flex gap-3">
                <button onClick={quitarUltima} disabled={seleccionadas.length === 0 || !!feedback}
                    className="flex-1 bg-gray-200 hover:bg-gray-300 disabled:opacity-40 text-gray-700 py-3 rounded-2xl font-bold transition">
                    ↩ Deshacer
                </button>
                <button onClick={verificar} disabled={totalSelec === 0 || !!feedback}
                    className="flex-2 bg-yellow-500 hover:bg-yellow-600 disabled:opacity-40 text-white px-8 py-3 rounded-2xl font-bold shadow-lg transition">
                    ✔ Entregar vuelto
                </button>
            </div>
        </div>
    );
}
