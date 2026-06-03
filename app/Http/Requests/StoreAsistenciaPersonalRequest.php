<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StoreAsistenciaPersonalRequest extends FormRequest
{
    public function authorize(): bool
    {
        return auth()->check();
    }

    public function rules(): array
    {
        return [
            'fecha'                     => ['required', 'date', 'before_or_equal:today'],
            'asistencias'               => ['required', 'array', 'min:1'],
            'asistencias.*.personal_id' => ['required', 'exists:personal,id'],
            'asistencias.*.estado'      => [
                'required',
                Rule::in([
                    'presente',
                    'ausente',
                    'licencia_con_goce',
                    'licencia_sin_goce',
                    'articulo_medico',
                    'franco',
                    'paro',
                ]),
            ],
            'asistencias.*.observacion' => ['nullable', 'string', 'max:255'],
        ];
    }

    public function messages(): array
    {
        return [
            'fecha.before_or_equal'              => 'No se puede registrar asistencia para fechas futuras.',
            'asistencias.required'               => 'Debe incluir al menos un registro de asistencia.',
            'asistencias.*.personal_id.exists'   => 'Uno de los empleados seleccionados no existe.',
            'asistencias.*.estado.in'            => 'El estado de asistencia no es válido.',
        ];
    }
}