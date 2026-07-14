<?php

namespace App\Exports;

use Carbon\Carbon;
use Illuminate\Support\Collection;
use Maatwebsite\Excel\Concerns\FromArray;
use Maatwebsite\Excel\Concerns\WithEvents;
use Maatwebsite\Excel\Concerns\WithHeadings;
use Maatwebsite\Excel\Concerns\WithTitle;
use Maatwebsite\Excel\Events\AfterSheet;
use PhpOffice\PhpSpreadsheet\Cell\Coordinate;
use PhpOffice\PhpSpreadsheet\Style\Alignment;
use PhpOffice\PhpSpreadsheet\Style\Fill;

/**
 * Exportación a Excel de la grilla mensual de asistencia del personal
 * (una fila por persona, una columna por día del mes), con:
 *  - sombreado de fines de semana y días marcados como evento,
 *  - referencia de siglas al final,
 *  - resumen de días laborables / no laborables del mes.
 */
class AsistenciaPersonalMesExport implements FromArray, WithHeadings, WithTitle, WithEvents
{
    private const CODIGOS = [
        'presente'           => 'P',
        'ausente'            => 'A',
        'licencia_con_goce'  => 'LC',
        'licencia_sin_goce'  => 'LS',
        'articulo_medico'    => 'AM',
        'franco'             => 'F',
        'paro'               => 'PA',
    ];

    private const ETIQUETAS = [
        'P'  => 'Presente',
        'A'  => 'Ausente',
        'LC' => 'Licencia con goce de haberes',
        'LS' => 'Licencia sin goce de haberes',
        'AM' => 'Artículo médico',
        'F'  => 'Franco',
        'PA' => 'Paro',
    ];

    private const TIPO_EVENTO_LABEL = [
        'feriado' => 'Evento',
        'asueto'  => 'Asueto',
        'otro'    => 'Otro',
    ];

    public function __construct(
        private readonly Collection $personal,
        private readonly array $matriz,
        private readonly int $diasEnMes,
        private readonly string $mes,
        private readonly array $feriadosDelMes = []
    ) {}

    public function title(): string
    {
        return 'Asistencia ' . $this->mes;
    }

    public function headings(): array
    {
        return array_merge(['Legajo', 'Apellido y nombre'], range(1, $this->diasEnMes));
    }

    public function array(): array
    {
        return $this->personal->map(function ($p) {
            $fila = [$p->legajo, "{$p->apellido}, {$p->nombre}"];
            for ($dia = 1; $dia <= $this->diasEnMes; $dia++) {
                $estado = $this->matriz[$p->id][$dia] ?? null;
                $fila[] = $estado ? (self::CODIGOS[$estado] ?? $estado) : '';
            }
            return $fila;
        })->toArray();
    }

    public function registerEvents(): array
    {
        return [
            AfterSheet::class => function (AfterSheet $event) {
                $sheet           = $event->sheet->getDelegate();
                $totalFilas      = $this->personal->count();
                $ultimaFilaDatos = 1 + $totalFilas; // fila 1 = encabezado
                $ultimaColuna    = Coordinate::stringFromColumnIndex(2 + $this->diasEnMes);
                $inicioMes       = Carbon::createFromFormat('Y-m', $this->mes)->startOfMonth();

                // ── Encabezado ───────────────────────────────────────────
                $sheet->getStyle("A1:{$ultimaColuna}1")->applyFromArray([
                    'font' => ['bold' => true, 'color' => ['rgb' => 'FFFFFF']],
                    'fill' => ['fillType' => Fill::FILL_SOLID, 'startColor' => ['rgb' => '185FA5']],
                    'alignment' => ['horizontal' => Alignment::HORIZONTAL_CENTER],
                ]);
                $sheet->getColumnDimension('A')->setAutoSize(true);
                $sheet->getColumnDimension('B')->setAutoSize(true);

                // ── Sombrear fines de semana y eventos (todas las filas) ──
                $diasNoLaborables = 0;
                for ($dia = 1; $dia <= $this->diasEnMes; $dia++) {
                    $col     = Coordinate::stringFromColumnIndex(2 + $dia);
                    $esFinde = in_array($inicioMes->copy()->day($dia)->dayOfWeek, [0, 6]);
                    $evento  = $this->feriadosDelMes[$dia] ?? null;

                    $sheet->getColumnDimension($col)->setWidth(4);

                    if ($esFinde || $evento) {
                        $diasNoLaborables++;
                        $color = $evento ? 'FCA5A5' : 'E5E7EB'; // rojo tenue para evento, gris para finde
                        $sheet->getStyle("{$col}2:{$col}{$ultimaFilaDatos}")->applyFromArray([
                            'fill' => ['fillType' => Fill::FILL_SOLID, 'startColor' => ['rgb' => $color]],
                        ]);
                        $sheet->getStyle("{$col}1")->applyFromArray([
                            'fill' => ['fillType' => Fill::FILL_SOLID, 'startColor' => ['rgb' => $evento ? '991B1B' : '6B7280']],
                        ]);
                    }
                }

                // ── Referencias de siglas ─────────────────────────────────
                $fila = $ultimaFilaDatos + 2;
                $sheet->setCellValue("A{$fila}", 'Referencias:');
                $sheet->getStyle("A{$fila}")->getFont()->setBold(true);
                $fila++;
                foreach (self::ETIQUETAS as $sigla => $etiqueta) {
                    $sheet->setCellValue("A{$fila}", $sigla);
                    $sheet->setCellValue("B{$fila}", $etiqueta);
                    $sheet->getStyle("A{$fila}")->getFont()->setBold(true);
                    $fila++;
                }

                // ── Resumen del mes ────────────────────────────────────────
                $fila++;
                $sheet->setCellValue("A{$fila}", 'Resumen del mes');
                $sheet->getStyle("A{$fila}")->getFont()->setBold(true);
                $fila++;
                $sheet->setCellValue("A{$fila}", 'Total de días del mes:');
                $sheet->setCellValue("B{$fila}", $this->diasEnMes);
                $fila++;
                $sheet->setCellValue("A{$fila}", 'Días no laborables (fines de semana + eventos):');
                $sheet->setCellValue("B{$fila}", $diasNoLaborables);
                $fila++;
                $sheet->setCellValue("A{$fila}", 'Días laborables/hábiles:');
                $sheet->setCellValue("B{$fila}", $this->diasEnMes - $diasNoLaborables);

                // ── Detalle de eventos del mes ─────────────────────────────
                if (count($this->feriadosDelMes) > 0) {
                    $fila += 2;
                    $sheet->setCellValue("A{$fila}", 'Eventos del mes:');
                    $sheet->getStyle("A{$fila}")->getFont()->setBold(true);
                    $fila++;
                    foreach ($this->feriadosDelMes as $dia => $info) {
                        $fechaTexto = str_pad((string) $dia, 2, '0', STR_PAD_LEFT) . '/' . $inicioMes->format('m/Y');
                        $tipoLabel  = self::TIPO_EVENTO_LABEL[$info['tipo']] ?? 'Evento';
                        $sheet->setCellValue("A{$fila}", $fechaTexto);
                        $sheet->setCellValue("B{$fila}", "{$info['descripcion']} ({$tipoLabel})");
                        $fila++;
                    }
                }
            },
        ];
    }
}
