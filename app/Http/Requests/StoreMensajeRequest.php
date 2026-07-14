<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class StoreMensajeRequest extends FormRequest
{
    public function authorize(): bool
    {
        return auth()->check();
    }

    public function rules(): array
    {
        return [
            'receptor_id' => ['required', 'exists:users,id'],
            'alumno_id'   => ['nullable', 'exists:alumnos,id'],
            'asunto'      => ['required', 'string', 'max:150'],
            'contenido'   => ['required', 'string', 'max:5000'],
        ];
    }

    public function messages(): array
    {
        return [
            'receptor_id.required' => 'Seleccioná un destinatario.',
            'receptor_id.exists'   => 'El destinatario no existe.',
            'asunto.required'      => 'El asunto es obligatorio.',
            'contenido.required'   => 'El mensaje no puede estar vacío.',
            'contenido.max'        => 'El mensaje no puede superar los 5000 caracteres.',
        ];
    }
}
