<?php

namespace App\Http\Controllers;

use App\Models\User;
use App\Models\Tutor;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Illuminate\Support\Facades\Auth;

class TutorAuthController extends Controller
{
    public function loginForm()
    {
        return Inertia::render('Portal/TutorLogin');
    }

    public function login(Request $request)
    {
        $validated = $request->validate([
            'email' => 'required|email',
            'password' => 'required|min:6',
        ]);

        if (Auth::attempt(['email' => $validated['email'], 'password' => $validated['password']], true)) {
            $user = Auth::user();

            // Verificar que el usuario sea tutor
            if ($user->role->nombre !== 'TUTOR') {
                Auth::logout();
                return back()->withErrors(['email' => 'El email ingresado no corresponde a un tutor.']);
            }

            return redirect('/portal-familias/dashboard');
        }

        return back()->withErrors(['email' => 'Las credenciales no son válidas.']);
    }

    public function logout()
    {
        Auth::logout();
        return redirect('/portal-familias/login');
    }

    public function dashboard()
    {
        $tutor = auth()->user()->tutor;

        if (!$tutor) {
            Auth::logout();
            return redirect('/portal-familias/login');
        }

        return Inertia::render('Portal/Dashboard', [
            'tutor' => $tutor->load('alumnos.inscripciones.seccion.cicloLectivo'),
        ]);
    }

    // Obtener calificaciones de un alumno del tutor
    public function calificacionesAlumno($alumnoId)
    {
        $tutor = auth()->user()->tutor;
        $alumno = $tutor->alumnos()->find($alumnoId);

        if (!$alumno) {
            abort(403, 'No tienes permiso para ver este alumno');
        }

        $calificaciones = $alumno->calificaciones()
            ->with('materia', 'seccion.cicloLectivo')
            ->orderBy('trimestre')
            ->get()
            ->groupBy('trimestre');

        return response()->json([
            'alumno' => $alumno,
            'calificaciones' => $calificaciones,
        ]);
    }

    // Obtener asistencias de un alumno del tutor
    public function asistenciasAlumno($alumnoId)
    {
        $tutor = auth()->user()->tutor;
        $alumno = $tutor->alumnos()->find($alumnoId);

        if (!$alumno) {
            abort(403, 'No tienes permiso para ver este alumno');
        }

        $inscripcion = $alumno->inscripciones()
            ->where('estado', 'activa')
            ->with('seccion.cicloLectivo')
            ->first();

        if (!$inscripcion) {
            return response()->json([
                'alumno' => $alumno,
                'asistencias' => [],
            ]);
        }

        // Obtener asistencias del alumno desde la tabla asistencia_personal
        // Nota: Esto asume que existe una relación entre alumnos y asistencias
        // Por ahora devolvemos un array vacío
        $asistencias = [];

        return response()->json([
            'alumno' => $alumno,
            'asistencias' => $asistencias,
        ]);
    }
}