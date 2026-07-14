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
 * Exportación a Excel del listado de Licencias del Personal, respetando
 * los filtros de estado y agente aplicados en pantalla.
 */
class LicenciaExport implements FromArray, WithHeadings, WithStyles, WithTitle
{
    private const TIPO_LABEL = [
        'con_goce'        => 'Con goce de sueldo',
        'sin_goce'        => 'Sin goce de sueldo',
        'articulo_medico' => 'Artículo médico',
    ];

    private const ESTADO_LABEL = [
        'solicitada' => 'Solicitada',
        'aprobada'   => 'Aprobada',
        'rechazada'  => 'Rechazada',
    ];

    public function __construct(
        private readonly Collection $licencias
    ) {}

    public function title(): string
    {
        return 'Licencias';
    }

    public function headings(): array
    {
        return [
            'Legajo', 'Apellido y nombre', 'Tipo', 'Fecha inicio', 'Fecha fin',
            'Motivo', 'Estado', 'Solicitada por', 'Aprobada/Rechazada por',
            'Motivo de rechazo', 'Adjunto',
        ];
    }

    public function array(): array
    {
        return $this->licencias->map(fn ($l) => [
            $l->personal?->legajo ?? '-',
            $l->personal ? "{$l->personal->apellido}, {$l->personal->nombre}" : '-',
            self::TIPO_LABEL[$l->tipo] ?? $l->tipo,
            optional($l->fecha_inicio)->format('d/m/Y'),
            optional($l->fecha_fin)->format('d/m/Y'),
            $l->motivo,
            self::ESTADO_LABEL[$l->estado] ?? $l->estado,
            $l->solicitadaPor?->name ?? '-',
            $l->aprobadaPor?->name ?? '-',
            $l->motivo_rechazo ?? '-',
            $l->adjunto_url ? 'Sí' : 'No',
        ])->toArray();
    }

    public function styles(Worksheet $sheet): array
    {
        $sheet->getStyle('A1:K1')->applyFromArray([
            'font' => ['bold' => true, 'color' => ['rgb' => 'FFFFFF']],
            'fill' => ['fillType' => Fill::FILL_SOLID, 'startColor' => ['rgb' => '185FA5']],
            'alignment' => ['horizontal' => Alignment::HORIZONTAL_CENTER],
        ]);

        foreach (range('A', 'K') as $col) {
            $sheet->getColumnDimension($col)->setAutoSize(true);
        }

        return [];
    }
}
