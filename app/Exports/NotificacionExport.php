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
 * Exportación a Excel de las notificaciones propias del usuario (tanto
 * enviadas como recibidas), indicando la dirección de cada una.
 */
class NotificacionExport implements FromArray, WithHeadings, WithStyles, WithTitle
{
    private const TIPO_LABEL = [
        'informacion' => 'Información',
        'alerta'      => 'Alerta',
        'urgente'     => 'Urgente',
    ];

    public function __construct(
        private readonly Collection $notificaciones,
        private readonly int $usuarioId
    ) {}

    public function title(): string
    {
        return 'Notificaciones';
    }

    public function headings(): array
    {
        return ['Dirección', 'Título', 'Tipo', 'De', 'Para', 'Mensaje', 'Fecha', 'Leída', 'Adjunto'];
    }

    public function array(): array
    {
        return $this->notificaciones->map(function ($n) {
            $direccion = $n->emisor_id === $this->usuarioId ? 'Enviada' : 'Recibida';

            return [
                $direccion,
                $n->titulo,
                self::TIPO_LABEL[$n->tipo] ?? $n->tipo,
                $n->emisor?->name ?? 'Sistema',
                $n->receptor?->name ?? '-',
                $n->mensaje,
                optional($n->created_at)->format('d/m/Y H:i'),
                $n->leida_at ? 'Sí' : 'No',
                $n->archivo_ruta ? 'Sí' : 'No',
            ];
        })->toArray();
    }

    public function styles(Worksheet $sheet): array
    {
        $sheet->getStyle('A1:I1')->applyFromArray([
            'font' => ['bold' => true, 'color' => ['rgb' => 'FFFFFF']],
            'fill' => ['fillType' => Fill::FILL_SOLID, 'startColor' => ['rgb' => '185FA5']],
            'alignment' => ['horizontal' => Alignment::HORIZONTAL_CENTER],
        ]);

        foreach (range('A', 'I') as $col) {
            $sheet->getColumnDimension($col)->setAutoSize(true);
        }

        return [];
    }
}
