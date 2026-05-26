<?php

namespace App\Http\Controllers;

use App\Models\Personal;
use App\Models\User;
use App\Models\Role;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Illuminate\Support\Facades\Hash;

class PersonalController extends Controller
{
    public function index()
    {
        $personal = Personal::with('usuario.role')
            ->orderBy('apellido')
            ->paginate(10);

        return Inertia::render('Personal/Index', [
            'personal' => $personal,
        ]);
    }

    public function create()
    {
        $roles = Role::whereIn('nombre', ['DOCENTE', 'ADMIN_TI'])
            ->get();

        return Inertia::render('Personal/Create', [
            'roles' => $roles,
        ]);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'nombre' => 'required|string|max:255',
            'apellido' => 'required|string|max:255',
            'dni' => 'required|string|unique:personal',
            'email' => 'required|email|unique:users',
            'tipo' => 'required|in:docente,no_docente',
            'cargo' => 'required_if:tipo,no_docente|nullable|string',
            'titulo' => 'required_if:tipo,docente|nullable|string',
            'fecha_ingreso' => 'required|date',
            'role_id' => 'required|exists:roles,id',
        ]);

        // Crear usuario
        $user = User::create([
            'name' => $validated['nombre'] . ' ' . $validated['apellido'],
            'email' => $validated['email'],
            'password' => Hash::make('password123'), // Contraseña temporal
            'role_id' => $validated['role_id'],
            'activo' => true,
        ]);

        // Crear personal
        Personal::create([
            'user_id' => $user->id,
            'legajo' => $this->generarLegajo(),
            'nombre' => $validated['nombre'],
            'apellido' => $validated['apellido'],
            'dni' => $validated['dni'],
            'tipo' => $validated['tipo'],
            'cargo' => $validated['cargo'] ?? null,
            'titulo' => $validated['titulo'] ?? null,
            'fecha_ingreso' => $validated['fecha_ingreso'],
            'situacion_revista' => 'activo',
        ]);

        return redirect('/personal')->with('success', 'Personal creado exitosamente.');
    }

    public function show(Personal $personal)
    {
        return Inertia::render('Personal/Show', [
            'personal' => $personal->load('usuario.role', 'asistencias', 'licencias'),
        ]);
    }

    public function edit(Personal $personal)
    {
        $roles = Role::whereIn('nombre', ['DOCENTE', 'ADMIN_TI'])
            ->get();

        return Inertia::render('Personal/Edit', [
            'personal' => $personal->load('usuario'),
            'roles' => $roles,
        ]);
    }

    public function update(Request $request, Personal $personal)
    {
        $validated = $request->validate([
            'nombre' => 'required|string|max:255',
            'apellido' => 'required|string|max:255',
            'email' => 'required|email|unique:users,email,' . $personal->user_id,
            'cargo' => 'nullable|string',
            'titulo' => 'nullable|string',
            'situacion_revista' => 'required|in:activo,licencia,jubilado',
            'role_id' => 'required|exists:roles,id',
        ]);

        // Actualizar usuario
        $personal->usuario->update([
            'name' => $validated['nombre'] . ' ' . $validated['apellido'],
            'email' => $validated['email'],
            'role_id' => $validated['role_id'],
        ]);

        // Actualizar personal
        $personal->update([
            'nombre' => $validated['nombre'],
            'apellido' => $validated['apellido'],
            'cargo' => $validated['cargo'],
            'titulo' => $validated['titulo'],
            'situacion_revista' => $validated['situacion_revista'],
        ]);

        return redirect('/personal')->with('success', 'Personal actualizado exitosamente.');
    }

    public function destroy(Personal $personal)
    {
        $personal->usuario->delete();
        $personal->delete();

        return redirect('/personal')->with('success', 'Personal eliminado exitosamente.');
    }

    private function generarLegajo()
    {
        $ultimoLegajo = Personal::max('legajo');
        $numero = $ultimoLegajo ? (int)substr($ultimoLegajo, 4) + 1 : 1;
        return 'LEG' . str_pad($numero, 6, '0', STR_PAD_LEFT);
    }
}