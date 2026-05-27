<?php

namespace App\Http\Controllers;

use App\Models\Alumno;
use App\Models\User;
use App\Models\Tutor;
use App\Models\Role;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Illuminate\Support\Facades\Hash;

class AlumnoController extends Controller
{
    public function index()
    {
        $alumnos = Alumno::with('usuario.role', 'tutores')
            ->orderBy('apellido')
            ->paginate(10);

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
            'nombre' => 'required|string|max:255',
            'apellido' => 'required|string|max:255',
            'dni' => 'required|string|unique:alumnos',
            'email' => 'required|email|unique:users',
            'fecha_nacimiento' => 'required|date',
            'genero' => 'nullable|in:masculino,femenino,otro',
            'domicilio' => 'nullable|string',
            'telefono' => 'nullable|string',
            'datos_medicos' => 'nullable|string',
            'alergias' => 'nullable|string',
            'obra_social' => 'nullable|string',
            'tutor_ids' => 'nullable|array',
            'tutor_ids.*' => 'exists:tutores,id',
        ]);

        // Crear usuario para el alumno
        $user = User::create([
            'name' => $validated['nombre'] . ' ' . $validated['apellido'],
            'email' => $validated['email'],
            'password' => Hash::make('password123'), // Contraseña temporal
            'role_id' => Role::where('nombre', 'ALUMNO')->first()->id,
            'activo' => true,
        ]);

        // Crear alumno
        $alumno = Alumno::create([
            'user_id' => $user->id,
            'legajo' => $this->generarLegajo(),
            'nombre' => $validated['nombre'],
            'apellido' => $validated['apellido'],
            'dni' => $validated['dni'],
            'fecha_nacimiento' => $validated['fecha_nacimiento'],
            'genero' => $validated['genero'],
            'domicilio' => $validated['domicilio'],
            'telefono' => $validated['telefono'],
            'datos_medicos' => $validated['datos_medicos'],
            'alergias' => $validated['alergias'],
            'obra_social' => $validated['obra_social'],
        ]);

        // Asociar tutores
        if (!empty($validated['tutor_ids'])) {
            foreach ($validated['tutor_ids'] as $tutorId) {
                $alumno->tutores()->attach($tutorId, ['es_responsable_principal' => false]);
            }
        }

        return redirect('/alumnos')->with('success', 'Alumno creado exitosamente.');
    }

    public function show(Alumno $alumno)
    {
        return Inertia::render('Alumnos/Show', [
            'alumno' => $alumno->load('usuario.role', 'tutores', 'inscripciones.seccion'),
        ]);
    }

    public function edit(Alumno $alumno)
    {
        $tutores = Tutor::where('activo', true)
            ->orderBy('apellido')
            ->get();

        return Inertia::render('Alumnos/Edit', [
            'alumno' => $alumno->load('usuario', 'tutores'),
            'tutores' => $tutores,
        ]);
    }

    public function update(Request $request, Alumno $alumno)
    {
        $validated = $request->validate([
            'nombre' => 'required|string|max:255',
            'apellido' => 'required|string|max:255',
            'email' => 'required|email|unique:users,email,' . $alumno->user_id,
            'fecha_nacimiento' => 'required|date',
            'genero' => 'nullable|in:masculino,femenino,otro',
            'domicilio' => 'nullable|string',
            'telefono' => 'nullable|string',
            'datos_medicos' => 'nullable|string',
            'alergias' => 'nullable|string',
            'obra_social' => 'nullable|string',
            'tutor_ids' => 'nullable|array',
            'tutor_ids.*' => 'exists:tutores,id',
        ]);

        // Actualizar usuario
        $alumno->usuario->update([
            'name' => $validated['nombre'] . ' ' . $validated['apellido'],
            'email' => $validated['email'],
        ]);

        // Actualizar alumno
        $alumno->update([
            'nombre' => $validated['nombre'],
            'apellido' => $validated['apellido'],
            'fecha_nacimiento' => $validated['fecha_nacimiento'],
            'genero' => $validated['genero'],
            'domicilio' => $validated['domicilio'],
            'telefono' => $validated['telefono'],
            'datos_medicos' => $validated['datos_medicos'],
            'alergias' => $validated['alergias'],
            'obra_social' => $validated['obra_social'],
        ]);

        // Actualizar tutores
        if (!empty($validated['tutor_ids'])) {
            $alumno->tutores()->sync($validated['tutor_ids']);
        }

        return redirect('/alumnos')->with('success', 'Alumno actualizado exitosamente.');
    }

    public function destroy(Alumno $alumno)
    {
        $alumno->usuario->delete();
        $alumno->delete();

        return redirect('/alumnos')->with('success', 'Alumno eliminado exitosamente.');
    }

    private function generarLegajo()
    {
        $ultimoLegajo = Alumno::max('legajo');
        $numero = $ultimoLegajo ? (int)substr($ultimoLegajo, 4) + 1 : 1;
        return 'ALU' . str_pad($numero, 6, '0', STR_PAD_LEFT);
    }
}