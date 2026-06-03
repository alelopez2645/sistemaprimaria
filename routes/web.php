<?php

use App\Http\Controllers\AuthController;
use App\Http\Controllers\PersonalController;
use App\Http\Controllers\AlumnoController;
use App\Http\Controllers\AsistenciaPersonalController;
use App\Http\Controllers\AsistenciaAlumnoController;
use App\Http\Controllers\LicenciaPersonalController;
use App\Http\Controllers\AuditoriaController;
use App\Http\Controllers\BackupController;
use App\Http\Controllers\NotificacionController;
use App\Http\Controllers\DocumentoController;
use App\Http\Controllers\CalificacionController;
use App\Http\Controllers\BoletinController;
use App\Http\Controllers\InscripcionController;
use App\Http\Controllers\DashboardEducativoController;
use App\Http\Controllers\TutorAuthController;
use Illuminate\Support\Facades\Route;
use Inertia\Inertia;
use App\Http\Controllers\CicloLectivoController;

// ── Página de inicio ────────────────────────────────────────────────────────
Route::get('/', function () {
    return auth()->check()
        ? redirect('/dashboard')
        : Inertia::render('Welcome');
});

// ── Autenticación (solo para invitados) ─────────────────────────────────────
Route::middleware('guest')->group(function () {
    Route::get('/login',  [AuthController::class, 'loginForm'])->name('login');
    Route::post('/login', [AuthController::class, 'login'])->name('login.store');
});

// ── Rutas protegidas ─────────────────────────────────────────────────────────
// CORRECCIÓN: se usa middleware 'auth' (sesión web) en lugar de 'auth:sanctum'.
// Inertia trabaja con sesiones; Sanctum solo se necesita para tokens API puros.
Route::middleware('auth')->group(function () {

    // ── Ciclo Lectivo (nuevo) ─────────────────────────────────────────────────
    Route::resource('ciclos-lectivos', CicloLectivoController::class)
        ->only(['index', 'create', 'store', 'show']);

    // Acciones adicionales de gestión de períodos
    Route::post('/ciclos-lectivos/{ciclosLectivo}/cerrar',
        [CicloLectivoController::class, 'cerrar']
    )->name('ciclos-lectivos.cerrar');

    Route::post('/ciclos-lectivos/{ciclosLectivo}/cerrar-periodo',
        [CicloLectivoController::class, 'cerrarPeriodo']
    )->name('ciclos-lectivos.cerrar-periodo');

    Route::post('/ciclos-lectivos/{ciclosLectivo}/reabrir-periodo',
        [CicloLectivoController::class, 'reabrirPeriodo']
    )->name('ciclos-lectivos.reabrir-periodo');

    // Dashboard principal
    Route::get('/dashboard', function () {
        return Inertia::render('Dashboard', [
            'user' => auth()->user()->load('role'),
        ]);
    })->name('dashboard');

    Route::post('/logout', [AuthController::class, 'logout'])->name('logout');

    // =========================================================================
    // ETAPA 1 — GESTIÓN ADMINISTRATIVA DEL PERSONAL
    // =========================================================================

    // Personal (ABM completo)
    Route::resource('personal', PersonalController::class);

    // Asistencia del personal
    Route::prefix('asistencia')->name('asistencia.')->group(function () {
        Route::get('/',                          [AsistenciaPersonalController::class, 'index'])->name('index');
        Route::get('/dashboard',                 [AsistenciaPersonalController::class, 'dashboard'])->name('dashboard');
        Route::get('/crear',                     [AsistenciaPersonalController::class, 'create'])->name('create');
        Route::post('/',                         [AsistenciaPersonalController::class, 'store'])->name('store');
        Route::get('/reporte/{personal}',        [AsistenciaPersonalController::class, 'reportePorPersona'])->name('reporte');
    });

    // Licencias del personal
    Route::resource('licencias', LicenciaPersonalController::class)->except(['edit', 'update']);
    Route::post('/licencias/{licencia}/aprobar', [LicenciaPersonalController::class, 'aprobar'])->name('licencias.aprobar');
    Route::post('/licencias/{licencia}/rechazar',[LicenciaPersonalController::class, 'rechazar'])->name('licencias.rechazar');
    Route::get('/licencias/{licencia}/descargar-adjunto', [LicenciaPersonalController::class, 'descargarAdjunto'])->name('licencias.descargar-adjunto');

    // Notificaciones internas
    Route::prefix('notificaciones')->name('notificaciones.')->group(function () {
        Route::get('/',                          [NotificacionController::class, 'index'])->name('index');
        Route::get('/crear',                     [NotificacionController::class, 'create'])->name('create');
        Route::post('/',                         [NotificacionController::class, 'store'])->name('store');
        Route::post('/{notificacion}/leer',      [NotificacionController::class, 'marcarLeida'])->name('leer');
    });
    // Endpoint JSON para badge de no leídas (se puede llamar desde React)
    Route::get('/api/notificaciones/no-leidas',  [NotificacionController::class, 'cantidadNoLeidas'])
        ->name('notificaciones.no-leidas');

    // Documentos institucionales
    Route::resource('documentos', DocumentoController::class);
    Route::get('/documentos/{documento}/descargar', [DocumentoController::class, 'descargar'])->name('documentos.descargar');

    // Auditoría y Backup — solo DIRECTOR y ADMIN_TI
    Route::middleware('solo.admin')->group(function () {
        Route::get('/auditoria',               [AuditoriaController::class, 'index'])->name('auditoria.index');
        Route::get('/auditoria/{auditoria}',   [AuditoriaController::class, 'show'])->name('auditoria.show');

        Route::get('/backup',                  [BackupController::class, 'index'])->name('backup.index');
        Route::post('/backup/realizar',        [BackupController::class, 'realizar'])->name('backup.realizar');
        Route::get('/backup/{backup}/descargar',[BackupController::class, 'descargar'])->name('backup.descargar');
    });

    // =========================================================================
    // ETAPA 2 — GESTIÓN EDUCATIVA DE ALUMNOS
    // =========================================================================

    // Alumnos (ABM completo)
    Route::resource('alumnos', AlumnoController::class);

    // Inscripciones
    // CORRECCIÓN: estas rutas faltaban completamente en web.php original.
    Route::resource('inscripciones', InscripcionController::class)->only(['index', 'create', 'store', 'destroy']);

    // Asistencia de alumnos
    // CORRECCIÓN: estas rutas también faltaban.
    Route::prefix('asistencia-alumnos')->name('asistencia-alumnos.')->group(function () {
        Route::get('/dashboard',               [AsistenciaAlumnoController::class, 'dashboard'])->name('dashboard');
        Route::get('/crear',                   [AsistenciaAlumnoController::class, 'create'])->name('create');
        Route::post('/',                       [AsistenciaAlumnoController::class, 'store'])->name('store');
        Route::get('/',                        [AsistenciaAlumnoController::class, 'index'])->name('index');
        Route::get('/reporte/{alumno}',        [AsistenciaAlumnoController::class, 'reportePorAlumno'])->name('reporte');
    });

    // Dashboard educativo (KPIs para dirección)
    // CORRECCIÓN: ruta faltante.
    Route::get('/dashboard-educativo',         [DashboardEducativoController::class, 'index'])->name('dashboard.educativo');

    // Calificaciones
    // CORRECCIÓN: rutas específicas definidas ANTES del resource para evitar
    // conflictos de parámetros con {calificacion}.
    Route::get('/calificaciones/alumno/{alumno}',                            [CalificacionController::class, 'porAlumno']);
    Route::get('/calificaciones/promedio/{alumno}/{seccion}/{trimestre}',     [CalificacionController::class, 'promedioAlumno']);
    Route::resource('calificaciones', CalificacionController::class);

    // Boletines
    Route::get('/boletines/alumno/{alumno}',                                 [BoletinController::class, 'porAlumno']);
    Route::get('/boletines/seccion/{seccion}/{trimestre}',                   [BoletinController::class, 'porSeccion']);
    Route::get('/boletines/{boletin}/pdf',                                   [BoletinController::class, 'descargarPdf'])->name('boletines.pdf');
    Route::resource('boletines', BoletinController::class);

    // =========================================================================
    // ETAPA 3 — PORTAL DE FAMILIAS
    // =========================================================================
    Route::prefix('portal-familias')->name('portal.')->group(function () {

        // Login del portal (solo invitados dentro del grupo auth — se manejan por separado)
        Route::middleware('guest')->group(function () {
            Route::get('/login',  [TutorAuthController::class, 'loginForm'])->name('login');
            Route::post('/login', [TutorAuthController::class, 'login'])->name('login.store');
        });

        Route::middleware('auth')->group(function () {
            Route::get('/dashboard',                            [TutorAuthController::class, 'dashboard'])->name('dashboard');
            Route::post('/logout',                              [TutorAuthController::class, 'logout'])->name('logout');
            Route::get('/alumno/{alumno}/calificaciones',       [TutorAuthController::class, 'calificacionesAlumno'])->name('alumno.calificaciones');
            Route::get('/alumno/{alumno}/asistencias',          [TutorAuthController::class, 'asistenciasAlumno'])->name('alumno.asistencias');
        });
    });
});

// ── API (tokens Sanctum — para consumo externo o móvil) ─────────────────────
Route::middleware('auth:sanctum')->prefix('api/v1')->name('api.')->group(function () {
    Route::get('/auth/me',  [AuthController::class, 'me'])->name('me');
    Route::post('/auth/logout', [AuthController::class, 'logout'])->name('logout');
});
