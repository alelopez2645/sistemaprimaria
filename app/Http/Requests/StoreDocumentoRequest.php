<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StoreDocumentoRequest extends FormRequest
{
    public function authorize(): bool
    {
        return auth()->check();
    }

    public function rules(): array
    {
        return [
            'titulo'          => ['required', 'string', 'max:255'],
            'tipo'            => ['required', Rule::in(['nota', 'expediente', 'acta', 'circular', 'resolucion'])],
            'descripcion'     => ['nullable', 'string', 'max:3000'],
            'fecha_documento' => ['required', 'date'],
            'estado'          => ['required', Rule::in(['borrador', 'activo', 'archivado'])],
            'archivo'         => ['nullable', 'file', 'mimes:pdf,doc,docx', 'max:10240'],
        ];
    }

    public function messages(): array
    {
        return [
            'tipo.in'      => 'El tipo de documento no es válido.',
            'estado.in'    => 'El estado no es válido.',
            'archivo.mimes' => 'El archivo debe ser PDF, DOC o DOCX.',
            'archivo.max'   => 'El archivo no puede superar los 10 MB.',
        ];
    }
}