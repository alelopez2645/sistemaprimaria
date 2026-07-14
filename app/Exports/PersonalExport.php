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
 * Exportación a Excel del listado de Personal (docentes / no docentes / todos).
 *
 * Usada por PersonalController::exportarExcel().
 */
class PersonalExport implements FromArray, WithHeadings, WithStyles, WithTitle
{
    public function __construct(
        private readonly Collection $personal
    ) {}

    public function title(): string
    {
        return 'Personal';
    }

    public function headings(): array
    {
        return [
            'Legajo',
            'Apellido y nombre',
            'DNI',
            'Tipo',
            'CUPOF',
            'Cargo',
            'Función',
            'Situación de revista',
            'Grado asignado',
            'Estado',
            'Fecha de alta',
            'Fecha de baja',
            'Observaciones',
            'Email',
        ];
    }

    public function array(): array
    {
        return $this->personal->map(fn ($p) => [
            $p->legajo,
            "{$p->apellido}, {$p->nombre}",
            $p->dni,
            $p->tipo === 'docente' ? 'Docente' : 'No Docente',
            $p->cupof ?? '-',
            $p->tipo === 'docente' ? $p->titulo : $p->cargo,
            $this->etiquetaFuncion($p->funcion),
            $this->etiquetaCondicionLaboral($p->condicion_laboral),
            $this->gradoAsignado($p),
            $this->etiquetaEstado($p),
            optional($p->fecha_ingreso)->format('d/m/Y'),
            optional($p->fecha_baja)->format('d/m/Y') ?? '-',
            $p->observaciones ?? '-',
            $p->usuario->email ?? '-',
        ])->toArray();
    }

    private function etiquetaCondicionLaboral(?string $valor): string
    {
        return match ($valor) {
            'titular'      => 'Titular',
            'reemplazante' => 'Reemplazante',
            'provisional'  => 'Provisional',
            'contratado'   => 'Contratado',
            'otros'        => 'Otros',
            default        => '-',
        };
    }

    private function etiquetaFuncion(?string $valor): string
    {
        return match ($valor) {
            'administrativo'       => 'Administrativo',
            'servicios_generales'  => 'Servicios Generales',
            'otros'                => 'Otros',
            default                => '-',
        };
    }

    private function etiquetaEstado($p): string
    {
        if ($p->esta_activo) {
            return 'Activo';
        }
        if ($p->situacion_revista === 'licencia') {
            return 'Licencia';
        }

        return match ($p->motivo_baja) {
            'licencia'   => 'Licencia',
            'renuncia'   => 'Renuncia',
            'jubilacion' => 'Jubilación',
            default      => 'Baja',
        };
    }

    private function gradoAsignado($personal): string
    {
        $seccion = $personal->seccionesTitular->first();

        return $seccion ? "{$seccion->grado}° \"{$seccion->division}\"" : '-';
    }

    public function styles(Worksheet $sheet): array
    {
        $totalFilas = $this->personal->count() + 1;

        $sheet->getStyle("A1:N1")->applyFromArray([
            'font' => ['bold' => true, 'color' => ['rgb' => 'FFFFFF']],
            'fill' => [
                'fillType'   => Fill::FILL_SOLID,
                'startColor' => ['rgb' => '185FA5'],
            ],
            'alignment' => ['horizontal' => Alignment::HORIZONTAL_CENTER],
        ]);

        foreach (range('A', 'N') as $col) {
            $sheet->getColumnDimension($col)->setAutoSize(true);
        }

        return [];
    }
}
