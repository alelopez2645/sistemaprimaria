export default function Welcome() {
    return (
        <div style={{ 
            minHeight: '100vh', 
            display: 'flex', 
            alignItems: 'center', 
            justifyContent: 'center',
            backgroundColor: '#f3f4f6',
            fontFamily: 'system-ui, -apple-system, sans-serif'
        }}>
            <div style={{ textAlign: 'center' }}>
                <h1 style={{ fontSize: '3rem', fontWeight: 'bold', color: '#1f2937' }}>
                    🎓 Sistema de Gestión Escolar
                </h1>
                <p style={{ fontSize: '1.25rem', color: '#6b7280', marginTop: '1rem' }}>
                    Laravel 13 + React 19 + Inertia.js 3
                </p>
                <p style={{ fontSize: '1rem', color: '#9ca3af', marginTop: '0.5rem' }}>
                    ✅ Backend configurado | ✅ Frontend configurado
                </p>
            </div>
        </div>
    );
}