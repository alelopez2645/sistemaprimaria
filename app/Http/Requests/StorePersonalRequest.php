<?php

namespace App\Http\Requests;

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
        return [
            'nombre'        => ['required', 'string', 'max:255'],
            'apellido'      => ['required', 'string', 'max:255'],
            'dni'           => ['required', 'string', Rule::unique('personal', 'dni')],
            'email'         => ['required', 'email', Rule::unique('users', 'email')],
            'tipo'          => ['required', Rule::in(['docente', 'no_docente'])],
            'cargo'         => ['required_if:tipo,no_docente', 'nullable', 'string', 'max:255'],
            'titulo'        => ['required_if:tipo,docente', 'nullable', 'string', 'max:255'],
            'fecha_ingreso' => ['required', 'date'],
            'role_id'       => ['required', 'exists:roles,id'],
            'domicilio'     => ['nullable', 'string', 'max:255'],
            'telefono'      => ['nullable', 'string', 'max:50'],
            'datos_medicos' => ['nullable', 'string'],
        ];
    }

    public function messages(): array
    {
        return [
            'dni.unique'           => 'Ya existe un empleado con ese DNI.',
            'email.unique'         => 'Ese email ya está registrado en el sistema.',
            'cargo.required_if'    => 'El cargo es obligatorio para personal no docente.',
            'titulo.required_if'   => 'El título habilitante es obligatorio para docentes.',
            'role_id.exists'       => 'El rol seleccionado no existe.',
        ];
    }
}