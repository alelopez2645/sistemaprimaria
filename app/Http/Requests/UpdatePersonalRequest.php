<?php

namespace App\Http\Requests;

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

        return [
            'nombre'            => ['required', 'string', 'max:255'],
            'apellido'          => ['required', 'string', 'max:255'],
            'email'             => ['required', 'email', Rule::unique('users', 'email')->ignore($personal->user_id)],
            'cargo'             => ['nullable', 'string', 'max:255'],
            'titulo'            => ['nullable', 'string', 'max:255'],
            'situacion_revista' => ['required', Rule::in(['activo', 'licencia', 'jubilado'])],
            'role_id'           => ['required', 'exists:roles,id'],
            'domicilio'         => ['nullable', 'string', 'max:255'],
            'telefono'          => ['nullable', 'string', 'max:50'],
            'datos_medicos'     => ['nullable', 'string'],
        ];
    }

    public function messages(): array
    {
        return [
            'email.unique' => 'Ese email ya está en uso por otro usuario.',
        ];
    }
}