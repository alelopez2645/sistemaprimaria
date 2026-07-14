import { useState } from 'react';
import { router } from '@inertiajs/react';

export default function BajaModal({ personal, onClose }) {
    const [motivo, setMotivo] = useState('');
    const [fechaBaja, setFechaBaja] = useState(new Date().toISOString().slice(0, 10));
    const [tipoDocumento, setTipoDocumento] = useState('otro');
    const [documento, setDocumento] = useState(null);
    const [enviando, setEnviando] = useState(false);
    const [error, setError] = useState('');

    const s = {
        label: { display: 'block', fontSize: '0.8125rem', fontWeight: '600', color: '#374151', marginBottom: '0.375rem' },
        input: { width: '100%', padding: '0.5rem 0.75rem', border: '1.5px solid #d1d5db', borderRadius: '0.5rem', boxSizing: 'border-box', fontSize: '0.875rem' },
        field: { marginBottom: '1rem' },
    };

    const confirmar = (e) => {
        e.preventDefault();
        if (!motivo) {
            setError('Elegí el motivo de la baja.');
            return;
        }
        setError('');
        setEnviando(true);

        const datos = { motivo_baja: motivo, fecha_baja: fechaBaja, tipo_documento: tipoDocumento };
        if (documento) datos.documento = documento;

        router.post(`/personal/${personal.id}/baja`, datos, {
            forceFormData: true,
            onSuccess: onClose,
            onError: (errs) => {
                setError(Object.values(errs)[0] || 'No se pudo procesar la baja.');
                setEnviando(false);
            },
        });
    };

    return (
        <div
            onClick={onClose}
            style={{ position: 'fixed', inset: 0, backgroundColor: 'rgba(17,24,39,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 100, padding: '1rem' }}
        >
            <div onClick={e => e.stopPropagation()} style={{ backgroundColor: 'white', borderRadius: '0.75rem', padding: '1.75rem', width: '100%', maxWidth: '440px', boxShadow: '0 10px 40px rgba(0,0,0,0.2)' }}>
                <h3 style={{ margin: '0 0 0.25rem', fontSize: '1.125rem', fontWeight: '700', color: '#111827' }}>Dar de baja</h3>
                <p style={{ margin: '0 0 1.25rem', color: '#6b7280', fontSize: '0.875rem' }}>{personal.apellido}, {personal.nombre} · Legajo {personal.legajo}</p>

                <form onSubmit={confirmar}>
                    <div style={s.field}>
                        <label style={s.label}>Motivo *</label>
                        <select value={motivo} onChange={e => setMotivo(e.target.value)} style={s.input} required>
                            <option value="">Seleccionar...</option>
                            <option value="licencia">Licencia</option>
                            <option value="renuncia">Renuncia</option>
                            <option value="jubilacion">Jubilación</option>
                            <option value="otros">Otros</option>
                        </select>
                    </div>

                    <div style={s.field}>
                        <label style={s.label}>Fecha de baja *</label>
                        <input type="date" value={fechaBaja} onChange={e => setFechaBaja(e.target.value)} style={s.input} required />
                    </div>

                    <div style={s.field}>
                        <label style={s.label}>Adjuntar documentación (opcional)</label>
                        <select value={tipoDocumento} onChange={e => setTipoDocumento(e.target.value)} style={{ ...s.input, marginBottom: '0.5rem' }}>
                            <option value="otro">Otro</option>
                            <option value="dni">DNI</option>
                            <option value="titulo">Título</option>
                            <option value="cupof">CUPOF</option>
                            <option value="cv">CV</option>
                            <option value="certificado_medico">Certificado médico</option>
                        </select>
                        <input type="file" accept=".pdf,.jpg,.jpeg,.png,.webp" onChange={e => setDocumento(e.target.files[0] || null)} style={s.input} />
                    </div>

                    {error && <p style={{ color: '#dc2626', fontSize: '0.8125rem', margin: '0 0 1rem' }}>{error}</p>}

                    <div style={{ display: 'flex', gap: '0.75rem', marginTop: '0.5rem' }}>
                        <button type="submit" disabled={enviando} style={{ flex: 1, backgroundColor: enviando ? '#fca5a5' : '#dc2626', color: 'white', padding: '0.625rem', borderRadius: '0.5rem', border: 'none', cursor: enviando ? 'not-allowed' : 'pointer', fontWeight: '600' }}>
                            {enviando ? 'Procesando...' : 'Confirmar baja'}
                        </button>
                        <button type="button" onClick={onClose} style={{ backgroundColor: '#f3f4f6', color: '#374151', padding: '0.625rem 1.25rem', borderRadius: '0.5rem', border: 'none', cursor: 'pointer', fontWeight: '600' }}>
                            Cancelar
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}
