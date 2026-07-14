<?php

namespace App\Http\Requests;

use App\Models\Feriado;
use Carbon\Carbon;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;
use Illuminate\Validation\Validator;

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

    /**
     * No se permite cargar asistencia los fines de semana ni en un día
     * marcado como feriado/asueto (esos días no se trabaja).
     */
    public function withValidator(Validator $validator): void
    {
        $validator->after(function (Validator $validator) {
            $fecha = $this->input('fecha');
            if (! $fecha) {
                return;
            }

            $dia = Carbon::parse($fecha);

            if ($dia->isWeekend()) {
                $validator->errors()->add('fecha', 'No se carga asistencia los fines de semana.');
                return;
            }

            $feriado = Feriado::whereDate('fecha', $dia->toDateString())->first();
            if ($feriado) {
                $validator->errors()->add('fecha', "Ese día es no laborable ({$feriado->descripcion}), no se carga asistencia.");
            }
        });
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