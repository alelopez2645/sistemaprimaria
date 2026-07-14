<!DOCTYPE html>
<html lang="es">
<head>
    <meta charset="UTF-8">
    <title>Asistencia {{ $fecha }}</title>
    <style>
        * { margin: 0; padding: 0; box-sizing: border-box; }
        body { font-family: DejaVu Sans, Arial, sans-serif; font-size: 10px; color: #1f2937; }

        .header { background-color: #1e3a5f; color: white; padding: 16px 20px; margin-bottom: 16px; }
        .header h1 { font-size: 16px; font-weight: bold; margin-bottom: 3px; }
        .header p { font-size: 10px; opacity: 0.85; }

        table.listado { width: 100%; border-collapse: collapse; }
        table.listado th { background-color: #1e3a5f; color: white; padding: 6px 8px; text-align: left; font-size: 9px; text-transform: uppercase; }
        table.listado td { padding: 6px 8px; border-bottom: 1px solid #e2e8f0; font-size: 9.5px; }
        table.listado tr:nth-child(even) td { background-color: #f1f5f9; }

        .badge { display: inline-block; padding: 2px 7px; border-radius: 8px; font-size: 8.5px; font-weight: bold; }
        .estado-presente          { background: #dcfce7; color: #166534; }
        .estado-ausente           { background: #fee2e2; color: #991b1b; }
        .estado-licencia_con_goce { background: #dbeafe; color: #1e40af; }
        .estado-licencia_sin_goce { background: #ede9fe; color: #5b21b6; }
        .estado-articulo_medico   { background: #fef3c7; color: #92400e; }
        .estado-franco            { background: #e0e7ff; color: #3730a3; }
        .estado-paro              { background: #fecaca; color: #7f1d1d; }

        .footer { margin-top: 20px; border-top: 1px solid #cbd5e1; padding-top: 10px; font-size: 8.5px; color: #94a3b8; text-align: center; }
    </style>
</head>
<body>

@php
    $etiquetas = [
        'presente' => 'Presente', 'ausente' => 'Ausente',
        'licencia_con_goce' => 'Licencia c/goce', 'licencia_sin_goce' => 'Licencia s/goce',
        'articulo_medico' => 'Artículo médico', 'franco' => 'Franco', 'paro' => 'Paro',
    ];
@endphp

<div class="header">
    <h1>Asistencia del Personal</h1>
    <p>{{ \Carbon\Carbon::parse($fecha)->translatedFormat('l d \d\e F \d\e Y') }} — {{ $registros->count() }} registros</p>
</div>

<table class="listado">
    <thead>
        <tr>
            <th>Legajo</th>
            <th>Apellido y nombre</th>
            <th>Tipo</th>
            <th>Rol</th>
            <th>Estado</th>
            <th>Observación</th>
        </tr>
    </thead>
    <tbody>
        @forelse ($registros as $a)
            <tr>
                <td>{{ $a->personal?->legajo }}</td>
                <td>{{ $a->personal ? $a->personal->apellido.', '.$a->personal->nombre : '-' }}</td>
                <td>{{ $a->personal?->tipo === 'docente' ? 'Docente' : 'No Docente' }}</td>
                <td>{{ $a->personal?->usuario?->role?->nombre ?? '-' }}</td>
                <td><span class="badge estado-{{ $a->estado }}">{{ $etiquetas[$a->estado] ?? $a->estado }}</span></td>
                <td>{{ $a->observacion ?? '-' }}</td>
            </tr>
        @empty
            <tr><td colspan="6" style="text-align:center; color:#94a3b8; padding:20px;">Sin registros para esta fecha.</td></tr>
        @endforelse
    </tbody>
</table>

<div class="footer">Sistema de Gestión Escolar — Documento generado automáticamente</div>

</body>
</html>
