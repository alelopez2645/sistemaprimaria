<?php

namespace App\Http\Controllers;

use App\Http\Requests\StorePersonalRequest;
use App\Http\Requests\UpdatePersonalRequest;
use App\Mail\BienvenidaMail;
use App\Models\Auditoria;
use App\Models\Personal;
use App\Models\Role;
use App\Models\User;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Str;
use Inertia\Inertia;

class PersonalController extends Controller
{
    public function index()
    {
        $this->authorize('viewAny', Personal::class);

        $personal = Personal::with('usuario.role')
            ->orderBy('apellido')
            ->paginate(15);

        return Inertia::render('Personal/Index', [
            'personal' => $personal,
        ]);
    }

    public function create()
    {
        $this->authorize('create', Personal::class);

        $roles = Role::whereIn('nombre', ['DOCENTE', 'SECRETARIO', 'DIRECTOR', 'ADMIN_TI'])->get();

        return Inertia::render('Personal/Create', [
            'roles' => $roles,
        ]);
    }

    public function store(StorePersonalRequest $request)
    {
        $this->authorize('create', Personal::class);

        $validated = $request->validated();

        $passwordTemporal = Str::random(12);

        $user = User::create([
            'name'     => $validated['nombre'] . ' ' . $validated['apellido'],
            'email'    => $validated['email'],
            'password' => Hash::make($passwordTemporal),
            'role_id'  => $validated['role_id'],
            'activo'   => true,
        ]);

        $personal = Personal::create([
            'user_id'           => $user->id,
            'legajo'            => $this->generarLegajo(),
            'nombre'            => $validated['nombre'],
            'apellido'          => $validated['apellido'],
            'dni'               => $validated['dni'],
            'tipo'              => $validated['tipo'],
            'cargo'             => $validated['cargo'] ?? null,
            'titulo'            => $validated['titulo'] ?? null,
            'fecha_ingreso'     => $validated['fecha_ingreso'],
            'domicilio'         => $validated['domicilio'] ?? null,
            'telefono'          => $validated['telefono'] ?? null,
            'datos_medicos'     => $validated['datos_medicos'] ?? null,
            'situacion_revista' => 'activo',
        ]);

        Auditoria::registrar('personal', 'crear', $personal->id, null, $personal->toArray());

        Mail::to($user->email)->queue(new BienvenidaMail($user, $passwordTemporal));

        return redirect()->route('personal.index')
            ->with('success', "Personal {$personal->legajo} creado. Email con credenciales enviado.");
    }

    public function show(Personal $personal)
    {
        $this->authorize('view', $personal);

        return Inertia::render('Personal/Show', [
            'personal' => $personal->load('usuario.role', 'asistencias', 'licencias'),
        ]);
    }

    public function edit(Personal $personal)
    {
        $this->authorize('update', $personal);

        $roles = Role::whereIn('nombre', ['DOCENTE', 'SECRETARIO', 'DIRECTOR', 'ADMIN_TI'])->get();

        return Inertia::render('Personal/Edit', [
            'personal' => $personal->load('usuario'),
            'roles'    => $roles,
        ]);
    }

    public function update(UpdatePersonalRequest $request, Personal $personal)
    {
        $this->authorize('update', $personal);

        $validated = $request->validated();
        $anterior  = $personal->toArray();

        $personal->usuario->update([
            'name'    => $validated['nombre'] . ' ' . $validated['apellido'],
            'email'   => $validated['email'],
            'role_id' => $validated['role_id'],
        ]);

        $personal->update([
            'nombre'            => $validated['nombre'],
            'apellido'          => $validated['apellido'],
            'cargo'             => $validated['cargo'] ?? null,
            'titulo'            => $validated['titulo'] ?? null,
            'situacion_revista' => $validated['situacion_revista'],
            'domicilio'         => $validated['domicilio'] ?? null,
            'telefono'          => $validated['telefono'] ?? null,
            'datos_medicos'     => $validated['datos_medicos'] ?? null,
        ]);

        Auditoria::registrar('personal', 'editar', $personal->id, $anterior, $personal->fresh()->toArray());

        return redirect()->route('personal.index')
            ->with('success', 'Personal actualizado exitosamente.');
    }

    public function destroy(Personal $personal)
    {
        $this->authorize('delete', $personal);

        Auditoria::registrar('personal', 'desactivar', $personal->id, $personal->toArray(), null);

        $personal->usuario->update(['activo' => false]);
        $personal->update(['situacion_revista' => 'jubilado']);

        return redirect()->route('personal.index')
            ->with('success', 'Personal desactivado del sistema.');
    }

    private function generarLegajo(): string
    {
        $ultimo = Personal::max('legajo');
        $numero = $ultimo ? ((int) substr($ultimo, 3)) + 1 : 1;
        return 'LEG' . str_pad($numero, 6, '0', STR_PAD_LEFT);
    }
}