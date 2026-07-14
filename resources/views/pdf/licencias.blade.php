<!DOCTYPE html>
<html lang="es">
<head>
    <meta charset="UTF-8">
    <title>Licencias</title>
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
        .estado-solicitada { background: #fef3c7; color: #92400e; }
        .estado-aprobada   { background: #dcfce7; color: #166534; }
        .estado-rechazada  { background: #fee2e2; color: #991b1b; }

        .footer { margin-top: 20px; border-top: 1px solid #cbd5e1; padding-top: 10px; font-size: 8.5px; color: #94a3b8; text-align: center; }
    </style>
</head>
<body>

@php
    $tipoLabel = [
        'con_goce' => 'Con goce de sueldo',
        'sin_goce' => 'Sin goce de sueldo',
        'articulo_medico' => 'Artículo médico',
    ];
    $estadoLabel = ['solicitada' => 'Solicitada', 'aprobada' => 'Aprobada', 'rechazada' => 'Rechazada'];
@endphp

<div class="header">
    <div class="header-right">
        <p>{{ now()->format('d/m/Y H:i') }}</p>
        <p>Total: {{ $licencias->count() }} licencias</p>
    </div>
    <h1>Licencias del Personal</h1>
    <p>Listado de licencias solicitadas, aprobadas y rechazadas</p>
</div>

<table class="listado">
    <thead>
        <tr>
            <th>Legajo</th>
            <th>Apellido y nombre</th>
            <th>Tipo</th>
            <th>Desde</th>
            <th>Hasta</th>
            <th>Motivo</th>
            <th>Estado</th>
            <th>Solicitada por</th>
            <th>Aprobada/Rechazada por</th>
        </tr>
    </thead>
    <tbody>
        @forelse ($licencias as $l)
            <tr>
                <td>{{ $l->personal?->legajo ?? '-' }}</td>
                <td>{{ $l->personal ? $l->personal->apellido.', '.$l->personal->nombre : '-' }}</td>
                <td>{{ $tipoLabel[$l->tipo] ?? $l->tipo }}</td>
                <td>{{ optional($l->fecha_inicio)->format('d/m/Y') }}</td>
                <td>{{ optional($l->fecha_fin)->format('d/m/Y') }}</td>
                <td>{{ \Illuminate\Support\Str::limit($l->motivo, 40) }}</td>
                <td><span class="badge estado-{{ $l->estado }}">{{ $estadoLabel[$l->estado] ?? $l->estado }}</span></td>
                <td>{{ $l->solicitadaPor?->name ?? '-' }}</td>
                <td>{{ $l->aprobadaPor?->name ?? '-' }}</td>
            </tr>
        @empty
            <tr><td colspan="9" style="text-align:center; color:#94a3b8; padding:20px;">No hay licencias con los filtros aplicados.</td></tr>
        @endforelse
    </tbody>
</table>

<div class="footer">Sistema de Gestión Escolar — Documento generado automáticamente</div>

</body>
</html>
