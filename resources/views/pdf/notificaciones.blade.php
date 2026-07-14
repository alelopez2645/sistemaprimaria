<!DOCTYPE html>
<html lang="es">
<head>
    <meta charset="UTF-8">
    <title>Notificaciones</title>
    <style>
        * { margin: 0; padding: 0; box-sizing: border-box; }
        body { font-family: DejaVu Sans, Arial, sans-serif; font-size: 10px; color: #1f2937; line-height: 1.4; }

        .header { background-color: #1e3a5f; color: white; padding: 16px 20px; margin-bottom: 16px; }
        .header h1 { font-size: 16px; font-weight: bold; margin-bottom: 3px; }
        .header p  { font-size: 10px; opacity: 0.85; }
        .header-right { float: right; text-align: right; }

        table.listado { width: 100%; border-collapse: collapse; }
        table.listado th { background-color: #1e3a5f; color: white; padding: 5px 6px; text-align: left; font-size: 8px; text-transform: uppercase; }
        table.listado td { padding: 5px 6px; border-bottom: 1px solid #e2e8f0; font-size: 8.5px; }
        table.listado tr:nth-child(even) td { background-color: #f1f5f9; }

        .badge { display: inline-block; padding: 2px 7px; border-radius: 8px; font-size: 8.5px; font-weight: bold; }
        .dir-enviada  { background: #e0e7ff; color: #3730a3; }
        .dir-recibida { background: #dbeafe; color: #1e40af; }

        .footer { margin-top: 20px; border-top: 1px solid #cbd5e1; padding-top: 10px; font-size: 8.5px; color: #94a3b8; text-align: center; }
    </style>
</head>
<body>

@php
    $tipoLabel = ['informacion' => 'Información', 'alerta' => 'Alerta', 'urgente' => 'Urgente'];
@endphp

<div class="header">
    <div class="header-right">
        <p>{{ now()->format('d/m/Y H:i') }}</p>
        <p>Total: {{ $notificaciones->count() }} notificaciones</p>
    </div>
    <h1>Notificaciones</h1>
    <p>Enviadas y recibidas por el usuario</p>
</div>

<table class="listado">
    <thead>
        <tr>
            <th>Dirección</th>
            <th>Título</th>
            <th>Tipo</th>
            <th>De</th>
            <th>Para</th>
            <th>Mensaje</th>
            <th>Fecha</th>
            <th>Leída</th>
        </tr>
    </thead>
    <tbody>
        @forelse ($notificaciones as $n)
            @php $direccion = $n->emisor_id === $usuarioId ? 'Enviada' : 'Recibida'; @endphp
            <tr>
                <td><span class="badge dir-{{ strtolower($direccion) }}">{{ $direccion }}</span></td>
                <td>{{ $n->titulo }}</td>
                <td>{{ $tipoLabel[$n->tipo] ?? $n->tipo }}</td>
                <td>{{ $n->emisor?->name ?? 'Sistema' }}</td>
                <td>{{ $n->receptor?->name ?? '-' }}</td>
                <td>{{ \Illuminate\Support\Str::limit($n->mensaje, 50) }}</td>
                <td>{{ optional($n->created_at)->format('d/m/Y H:i') }}</td>
                <td>{{ $n->leida_at ? 'Sí' : 'No' }}</td>
            </tr>
        @empty
            <tr><td colspan="8" style="text-align:center; color:#94a3b8; padding:20px;">No hay notificaciones.</td></tr>
        @endforelse
    </tbody>
</table>

<div class="footer">Sistema de Gestión Escolar — Documento generado automáticamente</div>

</body>
</html>
