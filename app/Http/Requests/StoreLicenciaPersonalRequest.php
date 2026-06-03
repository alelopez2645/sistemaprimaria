<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StoreLicenciaPersonalRequest extends FormRequest
{
    public function authorize(): bool
    {
        return auth()->check();
    }

    public function rules(): array
    {
        return [
            'personal_id'  => ['required', 'exists:personal,id'],
            'tipo'         => ['required', Rule::in(['con_goce', 'sin_goce', 'articulo_medico'])],
            'fecha_inicio' => ['required', 'date'],
            'fecha_fin'    => ['required', 'date', 'after_or_equal:fecha_inicio'],
            'motivo'       => ['required', 'string', 'max:1000'],
            'adjunto'      => ['nullable', 'file', 'mimes:pdf,jpg,jpeg,png', 'max:5120'],
        ];
    }

    public function messages(): array
    {
        return [
            'fecha_fin.after_or_equal' => 'La fecha de fin debe ser igual o posterior a la fecha de inicio.',
            'adjunto.mimes'            => 'El adjunto debe ser PDF, JPG o PNG.',
            'adjunto.max'              => 'El adjunto no puede superar los 5 MB.',
        ];
    }
}