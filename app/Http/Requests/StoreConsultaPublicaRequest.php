<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class StoreConsultaPublicaRequest extends FormRequest
{
    public function authorize(): bool
    {
        // Formulario público del sitio: cualquier visitante puede enviarlo.
        return true;
    }

    public function rules(): array
    {
        return [
            'nombre'   => ['required', 'string', 'max:150'],
            'email'    => ['required', 'email', 'max:190'],
            'telefono' => ['nullable', 'string', 'max:30'],
            'mensaje'  => ['required', 'string', 'max:2000'],
            'motivo'   => ['nullable', 'string', 'max:100'],

            // Honeypot: campo oculto para humanos, invisible en el formulario real.
            // Si viene con contenido, es casi seguro un bot.
            'sitio_web' => ['nullable', 'max:0'],
        ];
    }

    public function messages(): array
    {
        return [
            'nombre.required'  => 'Decinos tu nombre para poder responderte.',
            'email.required'   => 'Necesitamos un email de contacto.',
            'email.email'      => 'Ese email no parece válido.',
            'mensaje.required' => 'Contanos brevemente tu consulta.',
            'mensaje.max'      => 'El mensaje es demasiado largo.',
        ];
    }
}
