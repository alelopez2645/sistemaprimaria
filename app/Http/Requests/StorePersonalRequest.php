<?php

namespace App\Http\Requests;

use App\Models\Personal;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StorePersonalRequest extends FormRequest
{
    public function authorize(): bool
    {
        return auth()->check();
    }

    public function rules(): array
    {
        $tipo = $this->input('tipo');

        $condicionesValidas = $tipo === 'no_docente'
            ? ['titular', 'contratado', 'otros']
            : ['titular', 'reemplazante', 'provisional'];

        return [
            'nombre'            => ['required', 'string', 'max:255'],
            'apellido'          => ['required', 'string', 'max:255'],
            'dni'               => ['required', 'string', $this->reglaUnicidadCondicional('dni', 'DNI')],
            'email'             => ['required', 'email', Rule::unique('users', 'email')],
            'tipo'              => ['required', Rule::in(['docente', 'no_docente'])],
            'cargo'             => ['required_if:tipo,no_docente', 'nullable', 'string', 'max:255'],
            'titulo'            => ['required_if:tipo,docente', 'nullable', 'string', 'max:255'],
            'cupof'             => ['required_if:tipo,docente', 'nullable', 'string', 'max:50', $this->reglaUnicidadCondicional('cupof', 'CUPOF')],
            'funcion'           => ['required_if:tipo,no_docente', 'nullable', Rule::in(['administrativo', 'servicios_generales', 'otros'])],
            'condicion_laboral' => ['required', Rule::in($condicionesValidas)],
            'fecha_ingreso'     => ['required', 'date'],
            'fecha_baja'        => ['nullable', 'date', 'after_or_equal:fecha_ingreso'],
            'role_id'           => ['required', 'exists:roles,id'],
            'domicilio'         => ['nullable', 'string', 'max:255'],
            'telefono'          => ['nullable', 'string', 'max:50'],
            'datos_medicos'     => ['nullable', 'string'],
            'observaciones'     => ['nullable', 'string'],
        ];
    }

    /**
     * Permite que dos registros de Personal compartan el mismo DNI o CUPOF
     * (una misma persona puede volver a ingresar, o recuperar el mismo
     * CUPOF), siempre que como máximo uno de los que lo comparten esté
     * actualmente activo. Reutiliza el accessor `esta_activo` del modelo
     * para no duplicar la lógica de "¿la fecha de baja ya pasó?".
     */
    private function reglaUnicidadCondicional(string $columna, string $etiqueta): \Closure
    {
        return function (string $attribute, $value, \Closure $fail) use ($columna, $etiqueta) {
            if (! $value) {
                return;
            }

            $hayOtroActivo = Personal::where($columna, $value)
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
            'email.unique'                   => 'Ese email ya está registrado en el sistema.',
            'cargo.required_if'             => 'El cargo es obligatorio para personal no docente.',
            'titulo.required_if'            => 'El título habilitante es obligatorio para docentes.',
            'cupof.required_if'             => 'El CUPOF es obligatorio para docentes.',
            'funcion.required_if'           => 'La función es obligatoria para personal no docente.',
            'condicion_laboral.required'    => 'La situación de revista es obligatoria.',
            'condicion_laboral.in'          => 'La situación de revista seleccionada no es válida para este tipo de personal.',
            'fecha_baja.after_or_equal'     => 'La fecha de baja no puede ser anterior a la fecha de ingreso.',
            'role_id.exists'                => 'El rol seleccionado no existe.',
        ];
    }
}