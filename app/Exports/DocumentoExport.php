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
 * Exportación a Excel del listado de Documentos (Notas, Expedientes, Actas,
 * Circulares, Resoluciones), respetando los filtros aplicados en pantalla.
 */
class DocumentoExport implements FromArray, WithHeadings, WithStyles, WithTitle
{
    private const TIPO_LABEL = [
        'nota'       => 'Nota',
        'expediente' => 'Expediente',
        'acta'       => 'Acta',
        'circular'   => 'Circular',
        'resolucion' => 'Resolución',
    ];

    private const ESTADO_LABEL = [
        'borrador'  => 'Borrador',
        'activo'    => 'Activo',
        'archivado' => 'Archivado',
    ];

    public function __construct(
        private readonly Collection $documentos
    ) {}

    public function title(): string
    {
        return 'Documentos';
    }

    public function headings(): array
    {
        return ['Número', 'Título', 'Tipo', 'Estado', 'Fecha del documento', 'Creado por', 'Adjunto', 'Descripción'];
    }

    public function array(): array
    {
        return $this->documentos->map(fn ($d) => [
            $d->numero,
            $d->titulo,
            self::TIPO_LABEL[$d->tipo] ?? $d->tipo,
            self::ESTADO_LABEL[$d->estado] ?? $d->estado,
            optional($d->fecha_documento)->format('d/m/Y'),
            $d->creadoPor?->name ?? '-',
            $d->archivo_url ? 'Sí' : 'No',
            $d->descripcion ?? '-',
        ])->toArray();
    }

    public function styles(Worksheet $sheet): array
    {
        $sheet->getStyle('A1:H1')->applyFromArray([
            'font' => ['bold' => true, 'color' => ['rgb' => 'FFFFFF']],
            'fill' => ['fillType' => Fill::FILL_SOLID, 'startColor' => ['rgb' => '185FA5']],
            'alignment' => ['horizontal' => Alignment::HORIZONTAL_CENTER],
        ]);

        foreach (range('A', 'H') as $col) {
            $sheet->getColumnDimension($col)->setAutoSize(true);
        }

        return [];
    }
}
