<?php

namespace App\Exports;

use Illuminate\Support\Collection;
use Maatwebsite\Excel\Concerns\FromArray;
use Maatwebsite\Excel\Concerns\WithHeadings;
use Maatwebsite\Excel\Concerns\WithStyles;
use Maatwebsite\Excel\Concerns\WithTitle;
use PhpOffice\PhpSpreadsheet\Style\Alignment;
use PhpOffice\PhpSpreadsheet\Style\Fill;
use PhpOffice\PhpSpreadsheet\Worksheet\Worksheet;

/**
 * Exportación a Excel de la asistencia del personal para un día puntual
 * (usada desde los botones "Excel"/"PDF" del Dashboard de Asistencia).
 */
class AsistenciaPersonalDiaExport implements FromArray, WithHeadings, WithStyles, WithTitle
{
    private const ETIQUETAS = [
        'presente'           => 'Presente',
        'ausente'            => 'Ausente',
        'licencia_con_goce'  => 'Licencia c/goce',
        'licencia_sin_goce'  => 'Licencia s/goce',
        'articulo_medico'    => 'Artículo médico',
        'franco'             => 'Franco',
        'paro'               => 'Paro',
    ];

    public function __construct(
        private readonly Collection $registros,
        private readonly string $fecha
    ) {}

    public function title(): string
    {
        return 'Asistencia ' . $this->fecha;
    }

    public function headings(): array
    {
        return ['Legajo', 'Apellido y nombre', 'Tipo', 'Rol', 'Estado', 'Observación'];
    }

    public function array(): array
    {
        return $this->registros->map(fn ($a) => [
            $a->personal?->legajo,
            $a->personal ? "{$a->personal->apellido}, {$a->personal->nombre}" : '-',
            $a->personal?->tipo === 'docente' ? 'Docente' : 'No Docente',
            $a->personal?->usuario?->role?->nombre ?? '-',
            self::ETIQUETAS[$a->estado] ?? $a->estado,
            $a->observacion ?? '-',
        ])->toArray();
    }

    public function styles(Worksheet $sheet): array
    {
        $sheet->getStyle('A1:F1')->applyFromArray([
            'font' => ['bold' => true, 'color' => ['rgb' => 'FFFFFF']],
            'fill' => [
                'fillType'   => Fill::FILL_SOLID,
                'startColor' => ['rgb' => '185FA5'],
            ],
            'alignment' => ['horizontal' => Alignment::HORIZONTAL_CENTER],
        ]);

        foreach (range('A', 'F') as $col) {
            $sheet->getColumnDimension($col)->setAutoSize(true);
        }

        return [];
    }
}
