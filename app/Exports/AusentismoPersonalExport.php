<?php

namespace App\Exports;

use Maatwebsite\Excel\Concerns\FromArray;
use Maatwebsite\Excel\Concerns\WithHeadings;
use Maatwebsite\Excel\Concerns\WithStyles;
use Maatwebsite\Excel\Concerns\WithTitle;
use PhpOffice\PhpSpreadsheet\Worksheet\Worksheet;
use PhpOffice\PhpSpreadsheet\Style\Fill;
use PhpOffice\PhpSpreadsheet\Style\Alignment;

/**
 * Exportación a Excel del reporte de ausentismo del personal.
 *
 * Usada por ReporteAusentismoController::exportarExcel().
 * Requiere:  composer require maatwebsite/excel
 */
class AusentismoPersonalExport implements FromArray, WithHeadings, WithStyles, WithTitle
{
    public function __construct(
        private readonly array  $datos,
        private readonly string $mes
    ) {}

    public function title(): string
    {
        return 'Ausentismo ' . $this->mes;
    }

    public function headings(): array
    {
        return [
            'Legajo',
            'Apellido y nombre',
            'Tipo',
            'Total días',
            'Presentes',
            'Ausentes total',
            'Lic. con goce',
            'Lic. sin goce',
            'Art. médico',
            'Franco',
            'Paro',
            '% Ausentismo',
            'Alerta',
        ];
    }

    public function array(): array
    {
        return array_map(fn ($r) => [
            $r['legajo'],
            $r['nombre'],
            ucfirst($r['tipo']),
            $r['total_dias'],
            $r['presentes'],
            $r['ausentes'],
            $r['licencia_con_goce'],
            $r['licencia_sin_goce'],
            $r['articulo_medico'],
            $r['francos']  ?? 0,
            $r['paro'],
            $r['porcentaje_ausentismo'] . '%',
            $r['alerta'] ? 'SÍ' : 'No',
        ], $this->datos);
    }

    public function styles(Worksheet $sheet): array
    {
        $totalFilas = count($this->datos) + 1;   // +1 por el encabezado

        // Encabezado azul
        $sheet->getStyle('A1:M1')->applyFromArray([
            'font' => ['bold' => true, 'color' => ['rgb' => 'FFFFFF']],
            'fill' => [
                'fillType'   => Fill::FILL_SOLID,
                'startColor' => ['rgb' => '185FA5'],
            ],
            'alignment' => ['horizontal' => Alignment::HORIZONTAL_CENTER],
        ]);

        // Autowidth en columnas clave
        foreach (range('A', 'M') as $col) {
            $sheet->getColumnDimension($col)->setAutoSize(true);
        }

        // Resaltar filas con alerta
        foreach ($this->datos as $i => $row) {
            if ($row['alerta']) {
                $fila = $i + 2;  // +2 por base-1 y encabezado
                $sheet->getStyle("A{$fila}:M{$fila}")->applyFromArray([
                    'fill' => [
                        'fillType'   => Fill::FILL_SOLID,
                        'startColor' => ['rgb' => 'FAEEDA'],   // amber-50
                    ],
                ]);
            }
        }

        return [];
    }
}