<!DOCTYPE html>
<html>
<head>
    <meta charset="UTF-8">
    <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background: #2c3e50; color: white; padding: 20px; text-align: center; border-radius: 5px 5px 0 0; }
        .body { background: #ecf0f1; padding: 20px; }
        .footer { background: #34495e; color: white; padding: 15px; text-align: center; font-size: 12px; border-radius: 0 0 5px 5px; }
        .credentials { background: white; padding: 15px; margin: 20px 0; border-left: 4px solid #3498db; border-radius: 3px; }
        .credentials p { margin: 8px 0; }
        .code { background: #f8f9fa; padding: 10px; font-family: 'Courier New', monospace; border-radius: 3px; word-break: break-all; }
        .button { display: inline-block; background: #3498db; color: white; padding: 12px 24px; text-decoration: none; border-radius: 5px; margin-top: 15px; }
        .warning { background: #fff3cd; padding: 12px; border-left: 4px solid #ffc107; margin: 15px 0; border-radius: 3px; }
    </style>
</head>
<body>
    <div class="container">
        <div class="header">
            <h1>¡Bienvenido/a!</h1>
            <p>Sistema de Gestión Escolar Integral</p>
        </div>

        <div class="body">
            <p>Estimado/a <strong>{{ $user->name }}</strong>,</p>

            <p>Tu cuenta ha sido creada en el <strong>Sistema de Gestión Escolar</strong>. A continuación encontrarás tus credenciales de acceso:</p>

            <div class="credentials">
                <p><strong>Email:</strong></p>
                <div class="code">{{ $user->email }}</div>

                <p><strong>Contraseña Temporal:</strong></p>
                <div class="code">{{ $passwordTemporal }}</div>
            </div>

            <div class="warning">
                <strong>⚠️ Importante:</strong>
                <ul>
                    <li>Esta contraseña es temporal y debe ser cambiada en tu primer acceso</li>
                    <li>No compartas estas credenciales con nadie</li>
                    <li>El enlace de acceso está disponible 24 horas</li>
                </ul>
            </div>

            <p><strong>Para acceder al sistema:</strong></p>
            <a href="{{ $urlLogin }}" class="button">Ingresar al Sistema</a>

            <p style="margin-top: 30px; font-size: 12px; color: #666;">
                Si no solicitaste esta cuenta o tienes dudas, contacta a la administración escolar.
            </p>
        </div>

        <div class="footer">
            <p>© {{ date('Y') }} Sistema de Gestión Escolar Integral</p>
            <p>Esta es una comunicación automática. Por favor no responder a este email.</p>
        </div>
    </div>
</body>
</html>
