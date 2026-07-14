<!DOCTYPE html>
<html>
<head>
    <meta charset="UTF-8">
    <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background: #2452D9; color: white; padding: 20px; text-align: center; border-radius: 5px 5px 0 0; }
        .body { background: #f6f8fc; padding: 20px; }
        .datos { background: white; padding: 15px; margin: 20px 0; border-left: 4px solid #2452D9; border-radius: 3px; }
        .datos p { margin: 8px 0; }
        .mensaje { background: white; padding: 15px; margin: 15px 0; border-radius: 3px; white-space: pre-wrap; }
        .button { display: inline-block; background: #2452D9; color: white; padding: 12px 24px; text-decoration: none; border-radius: 5px; margin-top: 10px; }
        .footer { background: #101B33; color: white; padding: 15px; text-align: center; font-size: 12px; border-radius: 0 0 5px 5px; }
    </style>
</head>
<body>
    <div class="container">
        <div class="header">
            <h1 style="margin:0;">📩 Nueva consulta del sitio</h1>
            <p style="margin:4px 0 0;">Mensajero de Admisiones - Colegio</p>
        </div>

        <div class="body">
            <p>Llegó una consulta nueva desde la página pública del colegio:</p>

            <div class="datos">
                <p><strong>Nombre:</strong> {{ $consulta->nombre }}</p>
                <p><strong>Email:</strong> {{ $consulta->email }}</p>
                @if($consulta->telefono)
                    <p><strong>Teléfono:</strong> {{ $consulta->telefono }}</p>
                @endif
                @if($consulta->motivo)
                    <p><strong>Motivo:</strong> {{ $consulta->motivo }}</p>
                @endif
                <p><strong>Fecha:</strong> {{ $consulta->created_at->format('d/m/Y H:i') }} hs</p>
            </div>

            <p><strong>Mensaje:</strong></p>
            <div class="mensaje">{{ $consulta->mensaje }}</div>

            <a href="mailto:{{ $consulta->email }}" class="button">Responder por email</a>
        </div>

        <div class="footer">
            <p>Podés ver y marcar esta consulta como atendida en el sistema, sección "Consultas del sitio".</p>
        </div>
    </div>
</body>
</html>
