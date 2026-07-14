<!DOCTYPE html>
<html lang="es">
<head>
    <meta charset="UTF-8">
    <title>Asistencia {{ $mes }}</title>
    <style>
        * { margin: 0; padding: 0; box-sizing: border-box; }
        body { font-family: DejaVu Sans, Arial, sans-serif; font-size: 8px; color: #1f2937; }

        .header { background-color: #1e3a5f; color: white; padding: 12px 16px; margin-bottom: 12px; }
        .header h1 { font-size: 14px; font-weight: bold; margin-bottom: 2px; }
        .header p { font-size: 9px; opacity: 0.85; }

        table.grilla { width: 100%; border-collapse: collapse; }
        table.grilla th { background-color: #1e3a5f; color: white; padding: 3px 2px; text-align: center; font-size: 6.5px; }
        table.grilla th.nombre { text-align: left; padding: 3px 6px; }
        table.grilla th.finde { background-color: #6b7280; }
        table.grilla th.evento { background-color: #991b1b; }
        table.grilla td { padding: 2px; border-bottom: 1px solid #e2e8f0; text-align: center; font-size: 7px; }
        table.grilla td.nombre { text-align: left; padding: 3px 6px; white-space: nowrap; }
        table.grilla td.finde { background-color: #e5e7eb; }
        table.grilla td.evento { background-color: #fca5a5; }
        table.grilla tr:nth-child(even) td:not(.finde):not(.evento) { background-color: #f8fafc; }

        .p  { color: #166534; font-weight: bold; }
        .a  { color: #991b1b; font-weight: bold; }
        .lc { color: #1e40af; font-weight: bold; }
        .ls { color: #5b21b6; font-weight: bold; }
        .am { color: #92400e; font-weight: bold; }
        .f  { color: #3730a3; font-weight: bold; }
        .pa { color: #7f1d1d; font-weight: bold; }

        .bloque { margin-top: 14px; }
        .bloque h2 { font-size: 10px; margin-bottom: 4px; color: #1e3a5f; }
        .referencias { display: block; }
        .referencias span { display: inline-block; margin: 0 10px 3px 0; font-size: 7.5px; }
        .resumen td { padding: 2px 10px 2px 0; font-size: 8px; }
        .resumen td.valor { font-weight: bold; }
        .eventos-lista td { padding: 1px 10px 1px 0; font-size: 7.5px; }

        .footer { margin-top: 14px; border-top: 1px solid #cbd5e1; padding-top: 6px; font-size: 7px; color: #94a3b8; }
    </style>
</head>
<body>

@php
    $codigos = [
        'presente' => 'p', 'ausente' => 'a', 'licencia_con_goce' => 'lc',
        'licencia_sin_goce' => 'ls', 'articulo_medico' => 'am', 'franco' => 'f', 'paro' => 'pa',
    ];
    $tipoEventoLabel = ['feriado' => 'Evento', 'asueto' => 'Asueto', 'otro' => 'Otro'];
@endphp

<div class="header">
    <h1>Asistencia del Personal — {{ $inicioMes->translatedFormat('F \d\e Y') }}</h1>
    <p>{{ $personal->count() }} agentes</p>
</div>

<table class="grilla">
    <thead>
        <tr>
            <th class="nombre">Agente</th>
            @foreach ($dias as $dia)
                @php
                    $finde = in_array($inicioMes->copy()->day($dia)->dayOfWeek, [0, 6]);
                    $evento = $feriadosDelMes[$dia] ?? null;
                @endphp
                <th class="{{ $evento ? 'evento' : ($finde ? 'finde' : '') }}" title="{{ $evento['descripcion'] ?? '' }}">{{ $dia }}</th>
            @endforeach
        </tr>
    </thead>
    <tbody>
        @foreach ($personal as $p)
            <tr>
                <td class="nombre">{{ $p->apellido }}, {{ $p->nombre }}<br><span style="color:#94a3b8;font-size:6px;">{{ $p->legajo }}</span></td>
                @foreach ($dias as $dia)
                    @php
                        $estado = $matriz[$p->id][$dia] ?? null;
                        $finde = in_array($inicioMes->copy()->day($dia)->dayOfWeek, [0, 6]);
                        $evento = $feriadosDelMes[$dia] ?? null;
                        $clase = $estado ? ($codigos[$estado] ?? '') : ($evento ? 'evento' : ($finde ? 'finde' : ''));
                    @endphp
                    <td class="{{ $clase }}">{{ $estado ? strtoupper($codigos[$estado] ?? '') : '·' }}</td>
                @endforeach
            </tr>
        @endforeach
    </tbody>
</table>

<div class="bloque">
    <h2>Referencias</h2>
    <span class="referencias">
        <span><b>P</b>=Presente</span>
        <span><b>A</b>=Ausente</span>
        <span><b>LC</b>=Licencia con goce de haberes</span>
        <span><b>LS</b>=Licencia sin goce de haberes</span>
        <span><b>AM</b>=Artículo médico</span>
        <span><b>F</b>=Franco</span>
        <span><b>PA</b>=Paro</span>
        <span style="background-color:#e5e7eb; padding:1px 6px;">Fin de semana</span>
        <span style="background-color:#fca5a5; padding:1px 6px;">Evento / día no laborable</span>
    </span>
</div>

<div class="bloque">
    <h2>Resumen del mes</h2>
    <table class="resumen">
        <tr><td>Total de días del mes:</td><td class="valor">{{ $diasEnMes }}</td></tr>
        <tr><td>Días no laborables (fines de semana + eventos):</td><td class="valor">{{ $diasNoLaborables }}</td></tr>
        <tr><td>Días laborables/hábiles:</td><td class="valor">{{ $diasLaborables }}</td></tr>
    </table>
</div>

@if (count($feriadosDelMes) > 0)
    <div class="bloque">
        <h2>Eventos del mes</h2>
        <table class="eventos-lista">
            @foreach ($feriadosDelMes as $dia => $info)
                <tr>
                    <td>{{ str_pad($dia, 2, '0', STR_PAD_LEFT) }}/{{ $inicioMes->format('m/Y') }}</td>
                    <td>{{ $info['descripcion'] }}</td>
                    <td>{{ $tipoEventoLabel[$info['tipo']] ?? 'Evento' }}</td>
                </tr>
            @endforeach
        </table>
    </div>
@endif

<div class="footer">Sistema de Gestión Escolar — Documento generado automáticamente</div>

</body>
</html>
