<?php

namespace App\Http\Requests;

use App\Models\Personal;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UpdatePersonalRequest extends FormRequest
{
    public function authorize(): bool
    {
        return auth()->check();
    }

    public function rules(): array
    {
        // $this->route('personal') es el modelo Personal inyectado por route model binding
        $personal = $this->route('personal');

        // El formulario de edición no envía fecha_ingreso, pero la necesitamos
        // para poder validar que fecha_baja no sea anterior a ella.
        $this->merge([
            'fecha_ingreso' => $this->input('fecha_ingreso', optional($personal->fecha_ingreso)->format('Y-m-d')),
        ]);

        $condicionesValidas = $personal->tipo === 'no_docente'
            ? ['titular', 'contratado', 'otros']
            : ['titular', 'reemplazante', 'provisional'];

        return [
            'nombre'             => ['required', 'string', 'max:255'],
            'apellido'           => ['required', 'string', 'max:255'],
            'email'              => ['required', 'email', Rule::unique('users', 'email')->ignore($personal->user_id)],
            'cargo'              => ['nullable', 'string', 'max:255'],
            'titulo'             => ['nullable', 'string', 'max:255'],
            'cupof'              => ['nullable', 'string', 'max:50', $this->reglaUnicidadCondicional('cupof', 'CUPOF', $personal->id)],
            'funcion'            => ['nullable', Rule::in(['administrativo', 'servicios_generales', 'otros'])],
            'condicion_laboral'  => ['required', Rule::in($condicionesValidas)],
            'situacion_revista'  => ['required', Rule::in(['activo', 'licencia', 'jubilado'])],
            'fecha_baja'         => ['nullable', 'date', 'after_or_equal:fecha_ingreso'],
            'role_id'            => ['required', 'exists:roles,id'],
            'domicilio'          => ['nullable', 'string', 'max:255'],
            'telefono'           => ['nullable', 'string', 'max:50'],
            'email_personal'     => ['nullable', 'email', 'max:255'],
            'datos_medicos'      => ['nullable', 'string'],
            'observaciones'      => ['nullable', 'string'],
        ];
    }

    /**
     * Ver StorePersonalRequest::reglaUnicidadCondicional() — misma lógica,
     * pero ignorando el propio registro que se está editando.
     */
    private function reglaUnicidadCondicional(string $columna, string $etiqueta, int $ignorarId): \Closure
    {
        return function (string $attribute, $value, \Closure $fail) use ($columna, $etiqueta, $ignorarId) {
            if (! $value) {
                return;
            }

            $hayOtroActivo = Personal::where($columna, $value)
                ->where('id', '!=', $ignorarId)
                ->get()
                ->contains(fn (Personal $p) => $p->esta_activo);

            if ($hayOtroActivo) {
                $fail("Ya existe un agente activo con ese número de {$etiqueta}.");
            }
        };
    }

    public function messages(): array
    {
        return [
            'email.unique'                => 'Ese email ya está en uso por otro usuario.',
            'condicion_laboral.required'  => 'La situación de revista es obligatoria.',
            'condicion_laboral.in'        => 'La situación de revista seleccionada no es válida para este tipo de personal.',
        ];
    }
}