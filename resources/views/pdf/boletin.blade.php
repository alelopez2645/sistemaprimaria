<!DOCTYPE html>
<html lang="es">
<head>
    <meta charset="UTF-8">
    <title>Boletín de Calificaciones</title>
    <style>
        * { margin: 0; padding: 0; box-sizing: border-box; }
        body { font-family: DejaVu Sans, Arial, sans-serif; font-size: 11px; color: #1f2937; line-height: 1.5; }

        .header { background-color: #1e3a5f; color: white; padding: 20px 24px; margin-bottom: 20px; }
        .header h1 { font-size: 18px; font-weight: bold; margin-bottom: 4px; }
        .header p  { font-size: 11px; opacity: 0.85; }
        .header-right { float: right; text-align: right; }

        .card { background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 6px; padding: 14px 18px; margin-bottom: 16px; }
        .card h2 { font-size: 12px; font-weight: bold; color: #1e3a5f; margin-bottom: 10px; text-transform: uppercase; letter-spacing: 0.05em; border-bottom: 1px solid #cbd5e1; padding-bottom: 6px; }

        .grid-2 { width: 100%; }
        .grid-2 td { width: 50%; vertical-align: top; padding: 3px 0; }
        .label { font-weight: bold; color: #475569; }

        table.calificaciones { width: 100%; border-collapse: collapse; margin-top: 6px; }
        table.calificaciones th { background-color: #1e3a5f; color: white; padding: 8px 10px; text-align: left; font-size: 10px; }
        table.calificaciones td { padding: 8px 10px; border-bottom: 1px solid #e2e8f0; font-size: 11px; }
        table.calificaciones tr:nth-child(even) td { background-color: #f1f5f9; }

        .nota { font-size: 15px; font-weight: bold; text-align: center; }
        .nota.aprobado  { color: #16a34a; }
        .nota.desaprob  { color: #dc2626; }
        .nota.conceptual { color: #1d4ed8; font-size: 13px; }

        .resumen { width: 100%; margin-top: 14px; }
        .resumen td { padding: 6px 12px; }
        .resumen .key { font-weight: bold; color: #475569; width: 50%; }
        .resumen .val { font-size: 14px; font-weight: bold; }
        .resumen .val.verde { color: #16a34a; }
        .resumen .val.rojo  { color: #dc2626; }

        .conducta-badge { display: inline-block; padding: 3px 10px; border-radius: 10px; font-size: 10px; font-weight: bold; }
        .conducta-excelente  { background: #dcfce7; color: #166534; }
        .conducta-muy_buena  { background: #d1fae5; color: #065f46; }
        .conducta-buena      { background: #dbeafe; color: #1e40af; }
        .conducta-regular    { background: #fef3c7; color: #92400e; }
        .conducta-deficiente { background: #fee2e2; color: #991b1b; }

        .footer { margin-top: 30px; border-top: 1px solid #cbd5e1; padding-top: 14px; font-size: 9px; color: #94a3b8; text-align: center; }
        .firma-row { width: 100%; margin-top: 40px; }
        .firma-row td { text-align: center; width: 33%; padding-top: 30px; border-top: 1px solid #334155; font-size: 10px; }
    </style>
</head>
<body>

<!-- ENCABEZADO -->
<div class="header">
    <div class="header-right">
        <p>{{ now()->format('d/m/Y') }}</p>
        <p>Boletín N° {{ $boletin->id }}</p>
    </div>
    <h1>🎓 Boletín de Calificaciones</h1>
    <p>{{ $boletin->seccion->cicloLectivo->anio ?? '' }} · {{ $boletin->seccion->grado }}° Grado {{ $boletin->seccion->division }} · Turno {{ ucfirst($boletin->seccion->turno ?? '') }}</p>
</div>

<!-- DATOS DEL ALUMNO -->
<div class="card">
    <h2>Datos del Alumno</h2>
    <table class="grid-2">
        <tr>
            <td><span class="label">Apellido y nombre:</span> {{ $boletin->alumno->apellido }}, {{ $boletin->alumno->nombre }}</td>
            <td><span class="label">Legajo:</span> {{ $boletin->alumno->legajo }}</td>
        </tr>
        <tr>
            <td><span class="label">DNI:</span> {{ $boletin->alumno->dni }}</td>
            {{-- CORRECCIÓN: usar $label_periodo en lugar de trimestre hardcodeado --}}
            <td><span class="label">Período:</span> {{ $label_periodo }}</td>
        </tr>
        @if($boletin->alumno->tutores->first())
        <tr>
            <td colspan="2"><span class="label">Tutor/a:</span> {{ $boletin->alumno->tutores->first()->apellido }}, {{ $boletin->alumno->tutores->first()->nombre }}</td>
        </tr>
        @endif
    </table>
</div>

<!-- CALIFICACIONES -->
<div class="card">
    {{-- CORRECCIÓN: usar $label_periodo en lugar de "trimestre" --}}
    <h2>Calificaciones — {{ $label_periodo }}</h2>
    <table class="calificaciones">
        <thead>
            <tr>
                <th style="width:55%">Materia</th>
                <th style="width:15%; text-align:center">Escala</th>
                <th style="width:15%; text-align:center">Calificación</th>
                <th style="width:15%; text-align:center">Condición</th>
            </tr>
        </thead>
        <tbody>
            @forelse($calificaciones as $cal)
            <tr>
                <td>{{ $cal->materia->nombre ?? '—' }}</td>
                <td style="text-align:center; font-size:9px; color:#6b7280;">
                    {{ $cal->escala === 'conceptual' ? 'Conceptual' : 'Numérica' }}
                </td>
                @if($cal->escala === 'conceptual')
                    <td class="nota conceptual">{{ $cal->calificacion_conceptual ?? '—' }}</td>
                    <td style="text-align:center; font-size:10px; color:#6b7280;">—</td>
                @else
                    <td class="nota {{ ($cal->calificacion ?? 0) >= 7 ? 'aprobado' : 'desaprob' }}">
                        {{ $cal->calificacion !== null ? number_format($cal->calificacion, 1) : '—' }}
                    </td>
                    <td style="text-align:center; font-size:10px;">
                        @if($cal->calificacion !== null)
                            @if($cal->calificacion >= 7)
                                <span style="color:#16a34a; font-weight:bold;">Aprobado</span>
                            @else
                                <span style="color:#dc2626; font-weight:bold;">Desaprobado</span>
                            @endif
                        @else
                            <span style="color:#94a3b8;">Sin nota</span>
                        @endif
                    </td>
                @endif
            </tr>
            @if($cal->observaciones)
            <tr>
                <td colspan="4" style="font-size:9px; color:#6b7280; padding-top:0; padding-bottom:6px;">
                    Obs: {{ $cal->observaciones }}
                </td>
            </tr>
            @endif
            @empty
            <tr>
                <td colspan="4" style="text-align:center; color:#6b7280; padding:14px;">
                    Sin calificaciones registradas para este período.
                </td>
            </tr>
            @endforelse
        </tbody>
    </table>

    <!-- Resumen -->
    @if($boletin->promedio_general !== null)
    <table class="resumen">
        <tr>
            <td class="key">Promedio general del período:</td>
            {{-- CORRECCIÓN: umbral de aprobación obtenido de config, no hardcodeado --}}
            <td class="val {{ $boletin->aprobado ? 'verde' : 'rojo' }}">
                {{ number_format($boletin->promedio_general, 2) }}
            </td>
            <td class="key">Condición final:</td>
            <td class="val {{ $boletin->aprobado ? 'verde' : 'rojo' }}">
                {{ $boletin->aprobado ? 'APROBADO' : 'DESAPROBADO' }}
            </td>
        </tr>
        @if($boletin->conducta)
        <tr>
            <td class="key">Conducta:</td>
            <td colspan="3">
                <span class="conducta-badge conducta-{{ $boletin->conducta }}">
                    {{ strtoupper(str_replace('_', ' ', $boletin->conducta)) }}
                </span>
            </td>
        </tr>
        @endif
    </table>
    @endif
</div>

<!-- OBSERVACIONES -->
@if($boletin->observaciones_generales || $boletin->observaciones_conducta)
<div class="card">
    <h2>Observaciones</h2>
    @if($boletin->observaciones_generales)
        <p><span class="label">Observaciones generales:</span> {{ $boletin->observaciones_generales }}</p>
    @endif
    @if($boletin->observaciones_conducta)
        <p style="margin-top:6px;"><span class="label">Conducta:</span> {{ $boletin->observaciones_conducta }}</p>
    @endif
</div>
@endif

<!-- FIRMAS -->
<table class="firma-row">
    <tr>
        <td>Docente titular</td>
        <td>Director/a</td>
        <td>Padre / Madre / Tutor</td>
    </tr>
</table>

<!-- PIE -->
<div class="footer">
    Documento generado digitalmente el {{ now()->format('d/m/Y \a \l\a\s H:i') }} hs · Sistema de Gestión Escolar
</div>

</body>
</html>
