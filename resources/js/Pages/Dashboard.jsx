import { usePage } from '@inertiajs/react';

export default function Dashboard() {
    const { user } = usePage().props;

    const handleLogout = async () => {
        const response = await fetch('/logout', {
            method: 'POST',
            headers: {
                'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]')?.content,
            },
        });
        
        if (response.ok) {
            window.location.href = '/';
        }
    };

    return (
        <div style={{
            minHeight: '100vh',
            backgroundColor: '#f9fafb',
            fontFamily: 'system-ui, -apple-system, sans-serif',
        }}>
            {/* Header */}
            <header style={{
                backgroundColor: '#1f2937',
                color: 'white',
                padding: '1.5rem',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
            }}>
                <h1 style={{ fontSize: '1.5rem', fontWeight: 'bold', margin: 0 }}>
                    🎓 Gestión Escolar
                </h1>
                <button
                    onClick={handleLogout}
                    style={{
                        backgroundColor: '#ef4444',
                        color: 'white',
                        padding: '0.5rem 1rem',
                        borderRadius: '0.375rem',
                        border: 'none',
                        cursor: 'pointer',
                        fontWeight: '500',
                    }}
                >
                    Cerrar sesión
                </button>
            </header>

            {/* Main Content */}
            <main style={{ maxWidth: '1200px', margin: '0 auto', padding: '2rem' }}>
                <div style={{
                    backgroundColor: 'white',
                    padding: '2rem',
                    borderRadius: '0.5rem',
                    boxShadow: '0 1px 3px rgba(0, 0, 0, 0.1)',
                }}>
                    <h2 style={{
                        fontSize: '1.875rem',
                        fontWeight: 'bold',
                        marginBottom: '1rem',
                        color: '#1f2937',
                    }}>
                        Bienvenido, {user.name}
                    </h2>

                    <div style={{
                        backgroundColor: '#f0fdf4',
                        border: '1px solid #86efac',
                        padding: '1rem',
                        borderRadius: '0.375rem',
                        marginBottom: '2rem',
                    }}>
                        <p style={{ color: '#166534', margin: 0 }}>
                            ✅ Autenticación con Sanctum funcionando correctamente
                        </p>
                    </div>

                    <div style={{
                        display: 'grid',
                        gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
                        gap: '1.5rem',
                    }}>
                        <div style={{
                            backgroundColor: '#eff6ff',
                            border: '1px solid #93c5fd',
                            padding: '1.5rem',
                            borderRadius: '0.375rem',
                        }}>
                            <h3 style={{ margin: '0 0 0.5rem 0', color: '#1e40af' }}>Información de Usuario</h3>
                            <p style={{ margin: '0.25rem 0', color: '#374151' }}>
                                <strong>Email:</strong> {user.email}
                            </p>
                            <p style={{ margin: '0.25rem 0', color: '#374151' }}>
                                <strong>Rol:</strong> {user.role?.nombre || 'N/A'}
                            </p>
                            <p style={{ margin: '0.25rem 0', color: '#374151' }}>
                                <strong>Estado:</strong> {user.activo ? 'Activo' : 'Inactivo'}
                            </p>
                        </div>

                        <div style={{
                            backgroundColor: '#fefce8',
                            border: '1px solid #fde047',
                            padding: '1.5rem',
                            borderRadius: '0.375rem',
                        }}>
                            <h3 style={{ margin: '0 0 0.5rem 0', color: '#713f12' }}>Próximos Pasos</h3>
                            <ul style={{ margin: '0', paddingLeft: '1.25rem', color: '#374151' }}>
                                <li>Crear módulo de Gestión de Personal</li>
                                <li>Implementar asistencias</li>
                                <li>Desarrollar gestión de licencias</li>
                            </ul>
                        </div>
                    </div>
                </div>
            </main>
        </div>
    );
}