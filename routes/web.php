<?php

use App\Http\Controllers\AuthController;
use App\Http\Controllers\PersonalController;
use App\Http\Controllers\AlumnoController;
use App\Http\Controllers\AsistenciaPersonalController;
use Illuminate\Support\Facades\Route;
use Inertia\Inertia;
use App\Http\Controllers\CalificacionController;
use App\Http\Controllers\BoletinController;

// Rutas públicas
Route::get('/', function () {
    if (auth()->check()) {
        return redirect('/dashboard');
    }
    return Inertia::render('Welcome');
});

Route::middleware('guest')->group(function () {
    Route::get('/login', [AuthController::class, 'loginForm'])->name('login');
    Route::post('/login', [AuthController::class, 'login'])->name('login.store');
});

// Rutas protegidas (requieren autenticación)
Route::middleware('auth:sanctum')->group(function () {
    Route::get('/dashboard', function () {
        return Inertia::render('Dashboard', [
            'user' => auth()->user()->load('role'),
        ]);
    })->name('dashboard');

    Route::post('/logout', [AuthController::class, 'logout'])->name('logout');

    // Rutas de Personal
    Route::resource('personal', PersonalController::class);

    // Rutas de Alumnos
    Route::resource('alumnos', AlumnoController::class);

    // Rutas de Calificaciones
    Route::resource('calificaciones', CalificacionController::class);
    Route::get('/calificaciones/alumno/{alumno}', [CalificacionController::class, 'porAlumno']);
    Route::get('/calificaciones/promedio/{alumno}/{seccion}/{trimestre}', [CalificacionController::class, 'promedioAlumno']);

    // Rutas de Boletines
    Route::resource('boletines', BoletinController::class);
    Route::get('/boletines/alumno/{alumno}', [BoletinController::class, 'porAlumno']);
    Route::get('/boletines/seccion/{seccion}/{trimestre}', [BoletinController::class, 'porSeccion']);

    // Rutas de Asistencia
    Route::get('/asistencia', [AsistenciaPersonalController::class, 'index'])->name('asistencia.index');
    Route::get('/asistencia/crear', [AsistenciaPersonalController::class, 'create'])->name('asistencia.create');
    Route::post('/asistencia', [AsistenciaPersonalController::class, 'store'])->name('asistencia.store');
    Route::get('/asistencia/dashboard', [AsistenciaPersonalController::class, 'dashboard'])->name('asistencia.dashboard');
    Route::get('/asistencia/reporte/{personal}', [AsistenciaPersonalController::class, 'reportePorPersona'])->name('asistencia.reporte');
});

// API Routes
Route::middleware('auth:sanctum')->prefix('api/v1')->group(function () {
    Route::get('/auth/me', [AuthController::class, 'me']);
});