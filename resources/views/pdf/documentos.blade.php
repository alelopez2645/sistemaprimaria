<!DOCTYPE html>
<html lang="es">
<head>
    <meta charset="UTF-8">
    <title>Documentos</title>
    <style>
        * { margin: 0; padding: 0; box-sizing: border-box; }
        body { font-family: DejaVu Sans, Arial, sans-serif; font-size: 10px; color: #1f2937; }

        .header { background-color: #1e3a5f; color: white; padding: 16px 20px; margin-bottom: 16px; }
        .header h1 { font-size: 16px; font-weight: bold; margin-bottom: 3px; }
        .header p { font-size: 10px; opacity: 0.85; }
        .header-right { float: right; text-align: right; }

        table.listado { width: 100%; border-collapse: collapse; }
        table.listado th { background-color: #1e3a5f; color: white; padding: 6px 8px; text-align: left; font-size: 9px; text-transform: uppercase; }
        table.listado td { padding: 6px 8px; border-bottom: 1px solid #e2e8f0; font-size: 9.5px; }
        table.listado tr.par td { background-color: #f1f5f9; }

        .badge { display: inline-block; padding: 2px 7px; border-radius: 8px; font-size: 8.5px; font-weight: bold; }
        .estado-borrador  { background: #f3f4f6; color: #6b7280; }
        .estado-activo    { background: #dcfce7; color: #166534; }
        .estado-archivado { background: #e5e7eb; color: #374151; }

        .fila-descripcion td { padding: 0 8px 6px 8px; font-size: 8.5px; color: #6b7280; font-style: italic; border-bottom: 1px solid #e2e8f0; }

        .footer { margin-top: 20px; border-top: 1px solid #cbd5e1; padding-top: 10px; font-size: 8.5px; color: #94a3b8; text-align: center; }
    </style>
</head>
<body>

@php
    $tipoLabel = ['nota' => 'Nota', 'expediente' => 'Expediente', 'acta' => 'Acta', 'circular' => 'Circular', 'resolucion' => 'Resolución'];
    $estadoLabel = ['borrador' => 'Borrador', 'activo' => 'Activo', 'archivado' => 'Archivado'];
@endphp

<div class="header">
    <div class="header-right">
        <p>{{ now()->format('d/m/Y H:i') }}</p>
        <p>Total: {{ $documentos->count() }} documentos</p>
    </div>
    <h1>Registro de Documentos</h1>
    <p>Notas, expedientes, actas, circulares y resoluciones</p>
</div>

<table class="listado">
    <thead>
        <tr>
            <th>Número</th>
            <th>Título</th>
            <th>Tipo</th>
            <th>Estado</th>
            <th>Fecha</th>
            <th>Creado por</th>
            <th>Adjunto</th>
        </tr>
    </thead>
    <tbody>
        @forelse ($documentos as $d)
            <tr class="{{ $loop->iteration % 2 === 0 ? 'par' : '' }}">
                <td>{{ $d->numero }}</td>
                <td>{{ $d->titulo }}</td>
                <td>{{ $tipoLabel[$d->tipo] ?? $d->tipo }}</td>
                <td><span class="badge estado-{{ $d->estado }}">{{ $estadoLabel[$d->estado] ?? $d->estado }}</span></td>
                <td>{{ optional($d->fecha_documento)->format('d/m/Y') }}</td>
                <td>{{ $d->creadoPor?->name ?? '-' }}</td>
                <td>{{ $d->archivo_url ? 'Sí' : 'No' }}</td>
            </tr>
            @if ($d->descripcion)
                <tr class="fila-descripcion {{ $loop->iteration % 2 === 0 ? 'par' : '' }}">
                    <td></td>
                    <td colspan="6"><b>Descripción:</b> {{ $d->descripcion }}</td>
                </tr>
            @endif
        @empty
            <tr><td colspan="7" style="text-align:center; color:#94a3b8; padding:20px;">No hay documentos con los filtros aplicados.</td></tr>
        @endforelse
    </tbody>
</table>

<div class="footer">Sistema de Gestión Escolar — Documento generado automáticamente</div>

</body>
</html>
