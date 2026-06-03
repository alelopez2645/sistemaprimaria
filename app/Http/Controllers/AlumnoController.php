<?php

namespace App\Http\Controllers;

use App\Models\Alumno;
use App\Models\Auditoria;
use App\Models\Role;
use App\Models\Tutor;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;
use Inertia\Inertia;

class AlumnoController extends Controller
{
    public function index()
    {
        $alumnos = Alumno::with('usuario.role', 'tutores')
            ->orderBy('apellido')
            ->paginate(15);

        return Inertia::render('Alumnos/Index', [
            'alumnos' => $alumnos,
        ]);
    }

    public function create()
    {
        $tutores = Tutor::where('activo', true)
            ->orderBy('apellido')
            ->get();

        return Inertia::render('Alumnos/Create', [
            'tutores' => $tutores,
        ]);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'nombre'           => 'required|string|max:255',
            'apellido'         => 'required|string|max:255',
            'dni'              => 'required|string|unique:alumnos,dni',
            'email'            => 'required|email|unique:users,email',
            'fecha_nacimiento' => 'required|date|before:today',
            'genero'           => 'nullable|in:masculino,femenino,otro',
            'domicilio'        => 'nullable|string|max:255',
            'telefono'         => 'nullable|string|max:50',
            'datos_medicos'    => 'nullable|string',
            'alergias'         => 'nullable|string',
            'obra_social'      => 'nullable|string|max:255',
            // Tutores: array con id y si es responsable principal
            'tutores'                             => 'nullable|array',
            'tutores.*.id'                        => 'required|exists:tutores,id',
            'tutores.*.es_responsable_principal'  => 'nullable|boolean',
            'tutores.*.vinculo'                   => 'nullable|string|max:100',
        ]);

        // CORRECCIÓN: contraseña aleatoria segura
        $passwordTemporal = Str::random(12);

        $roleAlumno = Role::where('nombre', 'ALUMNO')->first();

        DB::transaction(function () use ($validated, $passwordTemporal, $roleAlumno, &$alumno) {
            $user = User::create([
                'name'     => $validated['nombre'] . ' ' . $validated['apellido'],
                'email'    => $validated['email'],
                'password' => Hash::make($passwordTemporal),
                'role_id'  => $roleAlumno->id,
                'activo'   => true,
            ]);

            $alumno = Alumno::create([
                'user_id'          => $user->id,
                'legajo'           => $this->generarLegajo(),
                'nombre'           => $validated['nombre'],
                'apellido'         => $validated['apellido'],
                'dni'              => $validated['dni'],
                'fecha_nacimiento' => $validated['fecha_nacimiento'],
                'genero'           => $validated['genero'] ?? null,
                'domicilio'        => $validated['domicilio'] ?? null,
                'telefono'         => $validated['telefono'] ?? null,
                'datos_medicos'    => $validated['datos_medicos'] ?? null,
                'alergias'         => $validated['alergias'] ?? null,
                'obra_social'      => $validated['obra_social'] ?? null,
                'activo'           => true,
            ]);

            // Asociar tutores con datos del pivot
            if (! empty($validated['tutores'])) {
                $pivotData = [];
                foreach ($validated['tutores'] as $tutorData) {
                    $pivotData[$tutorData['id']] = [
                        'es_responsable_principal' => $tutorData['es_responsable_principal'] ?? false,
                        'vinculo'                  => $tutorData['vinculo'] ?? null,
                    ];
                }
                $alumno->tutores()->sync($pivotData);
            }

            Auditoria::registrar('alumnos', 'crear', $alumno->id, null, $alumno->toArray());
        });

        return redirect()->route('alumnos.index')
            ->with('success', "Alumno {$alumno->legajo} creado. Contraseña temporal: {$passwordTemporal}");
    }

    public function show(Alumno $alumno)
    {
        return Inertia::render('Alumnos/Show', [
            'alumno' => $alumno->load(
                'usuario.role',
                'tutores',
                'inscripciones.seccion.cicloLectivo',
                'calificaciones',
                'asistencias'
            ),
        ]);
    }

    public function edit(Alumno $alumno)
    {
        $tutores = Tutor::where('activo', true)
            ->orderBy('apellido')
            ->get();

        return Inertia::render('Alumnos/Edit', [
            'alumno'  => $alumno->load('usuario', 'tutores'),
            'tutores' => $tutores,
        ]);
    }

    public function update(Request $request, Alumno $alumno)
    {
        $validated = $request->validate([
            'nombre'           => 'required|string|max:255',
            'apellido'         => 'required|string|max:255',
            'email'            => 'required|email|unique:users,email,' . $alumno->user_id,
            'fecha_nacimiento' => 'required|date|before:today',
            'genero'           => 'nullable|in:masculino,femenino,otro',
            'domicilio'        => 'nullable|string|max:255',
            'telefono'         => 'nullable|string|max:50',
            'datos_medicos'    => 'nullable|string',
            'alergias'         => 'nullable|string',
            'obra_social'      => 'nullable|string|max:255',
            'tutores'                             => 'nullable|array',
            'tutores.*.id'                        => 'required|exists:tutores,id',
            'tutores.*.es_responsable_principal'  => 'nullable|boolean',
            'tutores.*.vinculo'                   => 'nullable|string|max:100',
        ]);

        $anterior = $alumno->toArray();

        DB::transaction(function () use ($validated, $alumno, $anterior) {
            $alumno->usuario->update([
                'name'  => $validated['nombre'] . ' ' . $validated['apellido'],
                'email' => $validated['email'],
            ]);

            $alumno->update([
                'nombre'           => $validated['nombre'],
                'apellido'         => $validated['apellido'],
                'fecha_nacimiento' => $validated['fecha_nacimiento'],
                'genero'           => $validated['genero'] ?? null,
                'domicilio'        => $validated['domicilio'] ?? null,
                'telefono'         => $validated['telefono'] ?? null,
                'datos_medicos'    => $validated['datos_medicos'] ?? null,
                'alergias'         => $validated['alergias'] ?? null,
                'obra_social'      => $validated['obra_social'] ?? null,
            ]);

            if (isset($validated['tutores'])) {
                $pivotData = [];
                foreach ($validated['tutores'] as $tutorData) {
                    $pivotData[$tutorData['id']] = [
                        'es_responsable_principal' => $tutorData['es_responsable_principal'] ?? false,
                        'vinculo'                  => $tutorData['vinculo'] ?? null,
                    ];
                }
                $alumno->tutores()->sync($pivotData);
            }

            Auditoria::registrar('alumnos', 'editar', $alumno->id, $anterior, $alumno->fresh()->toArray());
        });

        return redirect()->route('alumnos.index')
            ->with('success', 'Alumno actualizado exitosamente.');
    }

    public function destroy(Alumno $alumno)
    {
        // CORRECCIÓN: baja lógica, no físico. Se preservan calificaciones,
        // asistencias e inscripciones históricas del alumno.
        Auditoria::registrar('alumnos', 'desactivar', $alumno->id, $alumno->toArray(), null);

        $alumno->usuario->update(['activo' => false]);
        $alumno->update(['activo' => false]);

        return redirect()->route('alumnos.index')
            ->with('success', 'Alumno dado de baja del sistema.');
    }

    // ── Privados ─────────────────────────────────────────────────────────────

    private function generarLegajo(): string
    {
        $ultimo = Alumno::max('legajo');
        $numero = $ultimo ? ((int) substr($ultimo, 3)) + 1 : 1;
        return 'ALU' . str_pad($numero, 6, '0', STR_PAD_LEFT);
    }
}