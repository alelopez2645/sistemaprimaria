<!DOCTYPE html>
<html lang="es">
<head>
    <meta charset="UTF-8">
    <title>{{ $titulo }}</title>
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
        .tipo-docente    { background: #dbeafe; color: #1e40af; }
        .tipo-no_docente { background: #fef3c7; color: #92400e; }
        .estado-activo   { background: #dcfce7; color: #166534; }
        .estado-licencia { background: #fef3c7; color: #92400e; }
        .estado-jubilado { background: #fee2e2; color: #991b1b; }

        .footer { margin-top: 20px; border-top: 1px solid #cbd5e1; padding-top: 10px; font-size: 8.5px; color: #94a3b8; text-align: center; }
    </style>
</head>
<body>

<div class="header">
    <div class="header-right">
        <p>{{ now()->format('d/m/Y H:i') }}</p>
        <p>Total: {{ $personal->count() }} registros</p>
    </div>
    <h1>{{ $titulo }}</h1>
    <p>Listado general del personal de la institución</p>
</div>

<table class="listado">
    <thead>
        <tr>
            <th>Legajo</th>
            <th>Apellido y nombre</th>
            <th>DNI</th>
            <th>Tipo</th>
            <th>CUPOF</th>
            <th>Cargo</th>
            <th>Función</th>
            <th>Sit. de revista</th>
            <th>Grado asignado</th>
            <th>Estado</th>
            <th>F. Alta</th>
            <th>F. Baja</th>
            <th>Observaciones</th>
        </tr>
    </thead>
    <tbody>
        @foreach ($personal as $p)
            @php
                $seccion = $p->seccionesTitular->first();
                $condicionLaboral = match ($p->condicion_laboral) {
                    'titular' => 'Titular',
                    'reemplazante' => 'Reemplazante',
                    'provisional' => 'Provisional',
                    'contratado' => 'Contratado',
                    'otros' => 'Otros',
                    default => '-',
                };
                $funcionLabel = match ($p->funcion) {
                    'administrativo' => 'Administrativo',
                    'servicios_generales' => 'Servicios Generales',
                    'otros' => 'Otros',
                    default => '-',
                };
                $estadoLabel = $p->esta_activo
                    ? 'Activo'
                    : ($p->situacion_revista === 'licencia'
                        ? 'Licencia'
                        : match ($p->motivo_baja) {
                            'licencia' => 'Licencia',
                            'renuncia' => 'Renuncia',
                            'jubilacion' => 'Jubilación',
                            default => 'Baja',
                        });
                $estadoClase = $p->esta_activo ? 'activo' : ($p->situacion_revista === 'licencia' ? 'licencia' : 'jubilado');
            @endphp
            <tr>
                <td>{{ $p->legajo }}</td>
                <td>{{ $p->apellido }}, {{ $p->nombre }}</td>
                <td>{{ $p->dni }}</td>
                <td><span class="badge tipo-{{ $p->tipo }}">{{ $p->tipo === 'docente' ? 'Docente' : 'No Docente' }}</span></td>
                <td>{{ $p->cupof ?? '-' }}</td>
                <td>{{ $p->tipo === 'docente' ? $p->titulo : $p->cargo }}</td>
                <td>{{ $funcionLabel }}</td>
                <td>{{ $condicionLaboral }}</td>
                <td>{{ $seccion ? $seccion->grado.'° "'.$seccion->division.'"' : '-' }}</td>
                <td><span class="badge estado-{{ $estadoClase }}">{{ $estadoLabel }}</span></td>
                <td>{{ optional($p->fecha_ingreso)->format('d/m/Y') }}</td>
                <td>{{ $p->fecha_baja ? $p->fecha_baja->format('d/m/Y') : '-' }}</td>
                <td>{{ \Illuminate\Support\Str::limit($p->observaciones ?? '-', 35) }}</td>
            </tr>
        @endforeach
    </tbody>
</table>

<div class="footer">
    Sistema de Gestión Escolar — Documento generado automáticamente
</div>

</body>
</html>
