import { useState } from 'react';
import { Link, router, usePage } from '@inertiajs/react';

// ─── Etiquetas y colores por estado ─────────────────────────────────────────
const ESTADO_CICLO = {
    preparacion: { label: 'En preparación', color: '#f59e0b', bg: '#fef3c7' },
    activo:      { label: 'Activo',          color: '#10b981', bg: '#d1fae5' },
    cerrado:     { label: 'Cerrado',         color: '#6b7280', bg: '#f3f4f6' },
};

// ─── Componente principal ────────────────────────────────────────────────────
export default function CicloLectivoIndex() {
    const { ciclos } = usePage().props;

    return (
        <div style={{ minHeight: '100vh', background: '#f8fafc', fontFamily: "'Segoe UI', sans-serif" }}>
            {/* Header */}
            <header style={{
                background: 'linear-gradient(135deg, #1e3a5f 0%, #2563eb 100%)',
                color: 'white',
                padding: '1.5rem 2rem',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
            }}>
                <div>
                    <h1 style={{ fontSize: '1.5rem', fontWeight: 700, margin: 0 }}>
                        📅 Ciclos Lectivos
                    </h1>
                    <p style={{ margin: '0.25rem 0 0', fontSize: '0.875rem', opacity: 0.85 }}>
                        Gestión de ciclos y períodos de calificación
                    </p>
                </div>
                <div style={{ display: 'flex', gap: '0.75rem' }}>
                    <Link
                        href="/dashboard"
                        style={{ color: 'rgba(255,255,255,0.8)', textDecoration: 'none', fontSize: '0.875rem' }}
                    >
                        ← Dashboard
                    </Link>
                    <Link
                        href="/ciclos-lectivos/create"
                        style={{
                            background: 'white',
                            color: '#1e3a5f',
                            padding: '0.5rem 1.25rem',
                            borderRadius: '0.5rem',
                            fontWeight: 600,
                            textDecoration: 'none',
                            fontSize: '0.875rem',
                        }}
                    >
                        + Nuevo Ciclo
                    </Link>
                </div>
            </header>

            <main style={{ maxWidth: '960px', margin: '2rem auto', padding: '0 1.5rem' }}>
                {ciclos.length === 0 ? (
                    <div style={{
                        textAlign: 'center', padding: '4rem', background: 'white',
                        borderRadius: '1rem', border: '2px dashed #cbd5e1',
                    }}>
                        <p style={{ fontSize: '1.125rem', color: '#64748b' }}>
                            No hay ciclos lectivos registrados.
                        </p>
                        <Link
                            href="/ciclos-lectivos/create"
                            style={{
                                display: 'inline-block', marginTop: '1rem',
                                background: '#2563eb', color: 'white',
                                padding: '0.625rem 1.5rem', borderRadius: '0.5rem',
                                textDecoration: 'none', fontWeight: 600,
                            }}
                        >
                            Crear primer ciclo
                        </Link>
                    </div>
                ) : (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                        {ciclos.map(ciclo => (
                            <CicloCard key={ciclo.id} ciclo={ciclo} />
                        ))}
                    </div>
                )}
            </main>
        </div>
    );
}

// ─── Tarjeta de ciclo con control de períodos ────────────────────────────────
function CicloCard({ ciclo }) {
    const [confirmCerrar, setConfirmCerrar] = useState(false);

    const estado = ESTADO_CICLO[ciclo.estado] ?? ESTADO_CICLO.preparacion;

    const cerrarCiclo = () => {
        router.post(`/ciclos-lectivos/${ciclo.id}/cerrar`, {}, {
            preserveScroll: true,
        });
        setConfirmCerrar(false);
    };

    return (
        <div style={{
            background: 'white',
            borderRadius: '1rem',
            boxShadow: '0 2px 8px rgba(0,0,0,0.06)',
            overflow: 'hidden',
            border: ciclo.estado === 'activo' ? '2px solid #2563eb' : '1px solid #e2e8f0',
        }}>
            {/* Cabecera de la tarjeta */}
            <div style={{
                padding: '1.25rem 1.5rem',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                borderBottom: '1px solid #f1f5f9',
            }}>
                <div>
                    <h2 style={{ margin: 0, fontSize: '1.25rem', fontWeight: 700, color: '#1e293b' }}>
                        Ciclo Lectivo {ciclo.anio}
                    </h2>
                    <p style={{ margin: '0.25rem 0 0', fontSize: '0.875rem', color: '#64748b' }}>
                        {ciclo.fecha_inicio} → {ciclo.fecha_fin}
                    </p>
                </div>
                <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
                    <span style={{
                        background: estado.bg,
                        color: estado.color,
                        padding: '0.25rem 0.875rem',
                        borderRadius: '9999px',
                        fontWeight: 600,
                        fontSize: '0.8125rem',
                    }}>
                        {estado.label}
                    </span>
                    <Link
                        href={`/ciclos-lectivos/${ciclo.id}`}
                        style={{
                            color: '#2563eb',
                            fontSize: '0.875rem',
                            textDecoration: 'none',
                            fontWeight: 500,
                        }}
                    >
                        Ver detalle →
                    </Link>
                    {ciclo.estado === 'activo' && (
                        <>
                            {!confirmCerrar ? (
                                <button
                                    onClick={() => setConfirmCerrar(true)}
                                    style={{
                                        background: '#fef2f2',
                                        color: '#dc2626',
                                        border: '1px solid #fecaca',
                                        padding: '0.375rem 0.875rem',
                                        borderRadius: '0.5rem',
                                        cursor: 'pointer',
                                        fontSize: '0.8125rem',
                                        fontWeight: 600,
                                    }}
                                >
                                    Cerrar Ciclo
                                </button>
                            ) : (
                                <div style={{ display: 'flex', gap: '0.5rem' }}>
                                    <span style={{ fontSize: '0.8rem', color: '#dc2626', alignSelf: 'center' }}>
                                        ¿Confirmar?
                                    </span>
                                    <button onClick={cerrarCiclo} style={btnDanger}>Sí, cerrar</button>
                                    <button onClick={() => setConfirmCerrar(false)} style={btnSecondary}>No</button>
                                </div>
                            )}
                        </>
                    )}
                </div>
            </div>

            {/* Grid de períodos */}
            {ciclo.estado !== 'preparacion' && (
                <div style={{ padding: '1rem 1.5rem' }}>
                    <p style={{ margin: '0 0 0.75rem', fontSize: '0.8125rem', color: '#64748b', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                        Estado de períodos
                    </p>
                    <PeriodosGrid cicloId={ciclo.id} cicloActivo={ciclo.estado === 'activo'} />
                </div>
            )}
        </div>
    );
}

// ─── Grid de períodos ────────────────────────────────────────────────────────
function PeriodosGrid({ cicloId, cicloActivo }) {
    const { ciclos } = usePage().props;
    const ciclo = ciclos.find(c => c.id === cicloId);
    const cerrados = ciclo?.periodos_cerrados ?? [];

    const PERIODOS = [
        { key: 'bim1',  label: '1° Bimestre' },
        { key: 'bim2',  label: '2° Bimestre' },
        { key: 'bim3',  label: '3° Bimestre' },
        { key: 'bim4',  label: '4° Bimestre' },
        { key: 'final', label: 'Nota Final' },
        { key: 'if1',   label: 'IF 1' },
        { key: 'if2',   label: 'IF 2' },
    ];

    return (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(140px, 1fr))', gap: '0.5rem' }}>
            {PERIODOS.map(p => (
                <PeriodoChip
                    key={p.key}
                    periodo={p}
                    cerrado={cerrados.includes(p.key)}
                    cicloId={cicloId}
                    cicloActivo={cicloActivo}
                />
            ))}
        </div>
    );
}

// ─── Chip individual de período ───────────────────────────────────────────────
function PeriodoChip({ periodo, cerrado, cicloId, cicloActivo }) {
    const [showMotivo, setShowMotivo] = useState(false);
    const [motivo, setMotivo] = useState('');

    const toggleCierre = () => {
        if (!cerrado) {
            // Cerrar período
            router.post(`/ciclos-lectivos/${cicloId}/cerrar-periodo`, {
                periodo: periodo.key,
            }, { preserveScroll: true });
        } else {
            // Reabrir — requiere motivo
            setShowMotivo(true);
        }
    };

    const reabrir = () => {
        if (!motivo.trim()) return;
        router.post(`/ciclos-lectivos/${cicloId}/reabrir-periodo`, {
            periodo: periodo.key,
            motivo,
        }, {
            preserveScroll: true,
            onSuccess: () => {
                setShowMotivo(false);
                setMotivo('');
            },
        });
    };

    return (
        <div style={{
            border: `1px solid ${cerrado ? '#e2e8f0' : '#bfdbfe'}`,
            borderRadius: '0.5rem',
            padding: '0.625rem 0.75rem',
            background: cerrado ? '#f8fafc' : '#eff6ff',
            position: 'relative',
        }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <span style={{
                    fontSize: '0.8rem',
                    fontWeight: 600,
                    color: cerrado ? '#94a3b8' : '#1d4ed8',
                }}>
                    {periodo.label}
                </span>
                <span style={{ fontSize: '1rem' }}>{cerrado ? '🔒' : '🔓'}</span>
            </div>

            <p style={{ margin: '0.25rem 0 0', fontSize: '0.75rem', color: cerrado ? '#94a3b8' : '#3b82f6' }}>
                {cerrado ? 'Cerrado' : 'Abierto'}
            </p>

            {cicloActivo && (
                <>
                    <button
                        onClick={toggleCierre}
                        style={{
                            marginTop: '0.5rem',
                            width: '100%',
                            padding: '0.25rem',
                            border: `1px solid ${cerrado ? '#e2e8f0' : '#bfdbfe'}`,
                            borderRadius: '0.375rem',
                            background: 'transparent',
                            color: cerrado ? '#64748b' : '#2563eb',
                            cursor: 'pointer',
                            fontSize: '0.75rem',
                            fontWeight: 500,
                        }}
                    >
                        {cerrado ? 'Reabrir' : 'Cerrar'}
                    </button>

                    {showMotivo && (
                        <div style={{
                            position: 'absolute',
                            top: '100%',
                            left: 0,
                            right: 0,
                            zIndex: 50,
                            background: 'white',
                            border: '1px solid #e2e8f0',
                            borderRadius: '0.5rem',
                            padding: '0.75rem',
                            boxShadow: '0 8px 24px rgba(0,0,0,0.12)',
                        }}>
                            <p style={{ margin: '0 0 0.5rem', fontSize: '0.8rem', fontWeight: 600, color: '#374151' }}>
                                Motivo de reapertura
                            </p>
                            <textarea
                                value={motivo}
                                onChange={e => setMotivo(e.target.value)}
                                placeholder="Ej: Corrección de calificación solicitada por docente"
                                style={{
                                    width: '100%',
                                    minHeight: '60px',
                                    border: '1px solid #d1d5db',
                                    borderRadius: '0.375rem',
                                    padding: '0.375rem',
                                    fontSize: '0.75rem',
                                    resize: 'vertical',
                                    boxSizing: 'border-box',
                                }}
                            />
                            <div style={{ display: 'flex', gap: '0.5rem', marginTop: '0.5rem' }}>
                                <button onClick={reabrir} style={{ ...btnDanger, fontSize: '0.75rem', flex: 1 }}>
                                    Confirmar
                                </button>
                                <button onClick={() => setShowMotivo(false)} style={{ ...btnSecondary, fontSize: '0.75rem', flex: 1 }}>
                                    Cancelar
                                </button>
                            </div>
                        </div>
                    )}
                </>
            )}
        </div>
    );
}

// ─── Estilos reutilizables ───────────────────────────────────────────────────
const btnDanger = {
    background: '#dc2626',
    color: 'white',
    border: 'none',
    padding: '0.375rem 0.875rem',
    borderRadius: '0.375rem',
    cursor: 'pointer',
    fontWeight: 600,
    fontSize: '0.8125rem',
};

const btnSecondary = {
    background: '#f1f5f9',
    color: '#475569',
    border: '1px solid #e2e8f0',
    padding: '0.375rem 0.875rem',
    borderRadius: '0.375rem',
    cursor: 'pointer',
    fontWeight: 500,
    fontSize: '0.8125rem',
};
