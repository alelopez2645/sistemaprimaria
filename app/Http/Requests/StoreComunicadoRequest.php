<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class StoreComunicadoRequest extends FormRequest
{
    public function authorize(): bool
    {
        // Solo personal con perfil puede emitir comunicados (no tutores ni alumnos)
        return auth()->check() && auth()->user()->personal !== null;
    }

    public function rules(): array
    {
        return [
            'titulo'                => ['required', 'string', 'max:200'],
            'cuerpo'                => ['required', 'string', 'max:10000'],
            'tipo'                  => ['required', 'in:circular,aviso,urgente'],
            'alcance'               => ['required', 'in:institucional,grado,seccion'],
            'grado_alcance'         => ['required_if:alcance,grado', 'nullable', 'integer', 'between:1,7'],
            'seccion_id'            => ['required_if:alcance,seccion', 'nullable', 'exists:secciones,id'],
            'requiere_confirmacion' => ['boolean'],
            'adjunto'               => ['nullable', 'file', 'mimes:pdf', 'max:5120'],
            'publicar_ahora'        => ['boolean'],
        ];
    }

    public function messages(): array
    {
        return [
            'titulo.required'            => 'El título es obligatorio.',
            'cuerpo.required'            => 'El cuerpo del mensaje es obligatorio.',
            'tipo.required'              => 'El tipo de comunicado es obligatorio.',
            'tipo.in'                    => 'El tipo debe ser circular, aviso o urgente.',
            'alcance.required'           => 'El alcance es obligatorio.',
            'alcance.in'                 => 'El alcance debe ser institucional, grado o sección.',
            'grado_alcance.required_if'  => 'Seleccioná el grado destinatario.',
            'grado_alcance.between'      => 'El grado debe estar entre 1° y 7°.',
            'seccion_id.required_if'     => 'Seleccioná la sección destinataria.',
            'seccion_id.exists'          => 'La sección seleccionada no existe.',
            'adjunto.mimes'              => 'El adjunto debe ser un archivo PDF.',
            'adjunto.max'                => 'El adjunto no puede superar los 5 MB.',
        ];
    }
}
