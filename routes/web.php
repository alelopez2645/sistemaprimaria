<?php

use App\Http\Controllers\AuthController;
use App\Http\Controllers\PerfilController;
use App\Http\Controllers\TwoFactorController;
use App\Http\Controllers\PersonalController;
use App\Http\Controllers\PersonalDocumentoController;
use App\Http\Controllers\AlumnoController;
use App\Http\Controllers\AsistenciaPersonalController;
use App\Http\Controllers\FeriadoController;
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
use App\Http\Controllers\ReporteAusentismoController;
use App\Http\Controllers\CicloLectivoController;
use App\Http\Controllers\HorarioController;
use App\Http\Controllers\SeccionController;
use App\Http\Controllers\MateriaController;
use App\Http\Controllers\ComunicadoController;
use App\Http\Controllers\MensajeController;
use App\Http\Controllers\FcmTokenController;
use Illuminate\Support\Facades\Route;
use Inertia\Inertia;
use App\Http\Controllers\JuegoController;
use App\Http\Controllers\HabilitacionJuegoController;
use App\Http\Controllers\ProgresoJuegoController;

// ── Inicio ────────────────────────────────────────────────────────────────────
Route::get('/', function () {
    return auth()->check() ? redirect('/dashboard') : Inertia::render('Welcome');
});

// ════════════════════════════════════════════════════════════════════════════
//  PORTAL DE FAMILIAS
// ════════════════════════════════════════════════════════════════════════════

Route::prefix('portal-familias')->name('portal.')->group(function () {

    Route::get('/login',  [TutorAuthController::class, 'loginForm'])->name('login');
    Route::post('/login', [TutorAuthController::class, 'login'])->name('login.store');

    Route::middleware('es.tutor')->group(function () {
        Route::post('/logout',    [TutorAuthController::class, 'logout'])->name('logout');
        Route::get('/dashboard',  [TutorAuthController::class, 'dashboard'])->name('dashboard');

        // Calificaciones y asistencias
        Route::get('/alumno/{alumno}/calificaciones', [TutorAuthController::class, 'calificacionesAlumno'])->name('alumno.calificaciones');
        Route::get('/alumno/{alumno}/asistencias',    [TutorAuthController::class, 'asistenciasAlumno'])->name('alumno.asistencias');

        // Comunicados (Etapa 3a)
        Route::get('/comunicados',                                 [TutorAuthController::class, 'comunicados'])->name('comunicados');
        Route::post('/comunicados/{comunicado}/confirmar-lectura', [TutorAuthController::class, 'confirmarLectura'])->name('comunicados.confirmar');

        // Mensajería (Etapa 3b)
        Route::get('/mensajes',                  [TutorAuthController::class, 'mensajes'])->name('mensajes');
        Route::post('/mensajes',                 [TutorAuthController::class, 'enviarMensaje'])->name('mensajes.store');
        Route::post('/mensajes/{mensaje}/leido', [TutorAuthController::class, 'marcarLeidoMensaje'])->name('mensajes.leido');

        // Juegos (Etapa 4)
        Route::get('/alumno/{alumno}/juegos', [TutorAuthController::class, 'galeriaJuegosPortal'])->name('alumno.juegos');

        // FCM token
        Route::post('/fcm-token', [TutorAuthController::class, 'registrarFcmToken'])->name('fcm-token.store');
    });
});

// ════════════════════════════════════════════════════════════════════════════
//  SISTEMA PRINCIPAL — invitados
// ════════════════════════════════════════════════════════════════════════════

Route::middleware('guest')->group(function () {
    Route::get('/login',  [AuthController::class, 'loginForm'])->name('login');
    Route::post('/login', [AuthController::class, 'login'])->name('login.store');

    Route::get('/forgot-password',        [AuthController::class, 'forgotPasswordForm'])->name('password.request');
    Route::post('/forgot-password',       [AuthController::class, 'forgotPassword'])->name('password.email');
    Route::get('/reset-password/{token}', [AuthController::class, 'resetPasswordForm'])->name('password.reset');
    Route::post('/reset-password',        [AuthController::class, 'resetPassword'])->name('password.update');

    Route::get('/two-factor/challenge',  [TwoFactorController::class, 'challengeForm'])->name('two-factor.challenge');
    Route::post('/two-factor/challenge', [TwoFactorController::class, 'challenge'])->name('two-factor.challenge.store');
});

// ════════════════════════════════════════════════════════════════════════════
//  SISTEMA PRINCIPAL — protegidas
// ════════════════════════════════════════════════════════════════════════════

Route::middleware('auth')->group(function () {

    Route::post('/logout', [AuthController::class, 'logout'])->name('logout');

    Route::get('/dashboard', function () {
        return Inertia::render('Dashboard', ['user' => auth()->user()->load('role')]);
    })->name('dashboard');

    Route::get('/perfil',          [PerfilController::class, 'index'])->name('perfil');
    Route::put('/perfil/password', [PerfilController::class, 'cambiarPassword'])->name('perfil.password');
    Route::get('/two-factor/setup',    [TwoFactorController::class, 'setup'])->name('two-factor.setup');
    Route::post('/two-factor/confirm', [TwoFactorController::class, 'confirm'])->name('two-factor.confirm');
    Route::delete('/two-factor',       [TwoFactorController::class, 'disable'])->name('two-factor.disable');

    // Ciclo Lectivo
    Route::resource('ciclos-lectivos', CicloLectivoController::class)->only(['index', 'create', 'store', 'show', 'edit', 'update']);
    Route::post('/ciclos-lectivos/{ciclosLectivo}/activar',                    [CicloLectivoController::class, 'activar'])->name('ciclos-lectivos.activar');
    Route::post('/ciclos-lectivos/{ciclosLectivo}/cerrar',                     [CicloLectivoController::class, 'cerrar'])->name('ciclos-lectivos.cerrar');
    Route::post('/ciclos-lectivos/{ciclosLectivo}/cerrar-periodo',             [CicloLectivoController::class, 'cerrarPeriodo'])->name('ciclos-lectivos.cerrar-periodo');
    Route::post('/ciclos-lectivos/{ciclosLectivo}/reabrir-periodo',            [CicloLectivoController::class, 'reabrirPeriodo'])->name('ciclos-lectivos.reabrir-periodo');
    Route::post('/ciclos-lectivos/{ciclosLectivo}/periodos',                   [CicloLectivoController::class, 'agregarPeriodo'])->name('ciclos-lectivos.periodos.store');
    Route::put('/ciclos-lectivos/{ciclosLectivo}/periodos/{periodo}',          [CicloLectivoController::class, 'actualizarPeriodo'])->name('ciclos-lectivos.periodos.update');
    Route::delete('/ciclos-lectivos/{ciclosLectivo}/periodos/{periodo}',       [CicloLectivoController::class, 'eliminarPeriodo'])->name('ciclos-lectivos.periodos.destroy');

    // CORRECCIÓN: Laravel singulariza 'secciones' como 'seccione' (su inflector
    // es solo para inglés), lo que rompía el route model binding — el controller
    // recibía un Seccion vacío en vez del real. Se fuerza el nombre correcto.
    Route::resource('secciones', SeccionController::class)->parameters(['secciones' => 'seccion']);
    Route::resource('materias',  MateriaController::class);

    Route::prefix('horarios')->name('horarios.')->group(function () {
        Route::get('/',                  [HorarioController::class, 'index'])->name('index');
        Route::get('/crear',             [HorarioController::class, 'create'])->name('create');
        Route::post('/',                 [HorarioController::class, 'store'])->name('store');
        Route::get('/seccion/{seccion}', [HorarioController::class, 'porSeccion'])->name('por-seccion');
        Route::get('/mi-horario',        [HorarioController::class, 'miHorario'])->name('mi-horario');
        Route::get('/docente/{docente}', [HorarioController::class, 'porDocente'])->name('por-docente');
        Route::get('/{horario}/editar',  [HorarioController::class, 'edit'])->name('edit');
        Route::put('/{horario}',         [HorarioController::class, 'update'])->name('update');
        Route::delete('/{horario}',      [HorarioController::class, 'destroy'])->name('destroy');
    });

    // ── Etapa 1 ───────────────────────────────────────────────────────────────
    Route::get('/personal/exportar/excel', [PersonalController::class, 'exportarExcel'])->name('personal.exportar.excel');
    Route::get('/personal/exportar/pdf',   [PersonalController::class, 'exportarPdf'])->name('personal.exportar.pdf');
    Route::get('/personal/buscar',         [PersonalController::class, 'buscarSugerencias'])->name('personal.buscar');
    Route::post('/personal/{personal}/documentos',      [PersonalDocumentoController::class, 'store'])->name('personal.documentos.store');
    Route::get('/personal/documentos/{documento}/ver',   [PersonalDocumentoController::class, 'ver'])->name('personal.documentos.ver');
    Route::delete('/personal/documentos/{documento}',    [PersonalDocumentoController::class, 'destroy'])->name('personal.documentos.destroy');
    Route::post('/personal/{personal}/baja',             [PersonalController::class, 'darDeBaja'])->name('personal.baja');
    Route::resource('personal', PersonalController::class);

    Route::prefix('asistencia')->name('asistencia.')->group(function () {
        Route::get('/',                   [AsistenciaPersonalController::class, 'index'])->name('index');
        Route::get('/dashboard',          [AsistenciaPersonalController::class, 'dashboard'])->name('dashboard');
        Route::get('/crear',              [AsistenciaPersonalController::class, 'create'])->name('create');
        Route::post('/',                  [AsistenciaPersonalController::class, 'store'])->name('store');
        Route::get('/exportar/excel',     [AsistenciaPersonalController::class, 'exportarExcel'])->name('exportar.excel');
        Route::get('/exportar/pdf',       [AsistenciaPersonalController::class, 'exportarPdf'])->name('exportar.pdf');
        Route::get('/exportar-mes/excel', [AsistenciaPersonalController::class, 'exportarExcelMes'])->name('exportar-mes.excel');
        Route::get('/exportar-mes/pdf',   [AsistenciaPersonalController::class, 'exportarPdfMes'])->name('exportar-mes.pdf');
        Route::get('/feriados',           [FeriadoController::class, 'index'])->name('feriados.index');
        Route::post('/feriados',          [FeriadoController::class, 'store'])->name('feriados.store');
        Route::delete('/feriados/{feriado}', [FeriadoController::class, 'destroy'])->name('feriados.destroy');
        Route::get('/reporte/{personal}', [AsistenciaPersonalController::class, 'reportePorPersona'])->name('reporte');
    });

    Route::get('/licencias/exportar/excel', [LicenciaPersonalController::class, 'exportarExcel'])->name('licencias.exportar.excel');
    Route::get('/licencias/exportar/pdf',   [LicenciaPersonalController::class, 'exportarPdf'])->name('licencias.exportar.pdf');
    Route::resource('licencias', LicenciaPersonalController::class)->except(['edit', 'update']);
    Route::post('/licencias/{licencia}/aprobar',          [LicenciaPersonalController::class, 'aprobar'])->name('licencias.aprobar');
    Route::post('/licencias/{licencia}/rechazar',         [LicenciaPersonalController::class, 'rechazar'])->name('licencias.rechazar');
    Route::get('/licencias/{licencia}/descargar-adjunto', [LicenciaPersonalController::class, 'descargarAdjunto'])->name('licencias.descargar-adjunto');

    Route::get('/notificaciones/exportar/excel', [NotificacionController::class, 'exportarExcel'])->name('notificaciones.exportar.excel');
    Route::get('/notificaciones/exportar/pdf',   [NotificacionController::class, 'exportarPdf'])->name('notificaciones.exportar.pdf');
    Route::prefix('notificaciones')->name('notificaciones.')->group(function () {
        Route::get('/',                        [NotificacionController::class, 'index'])->name('index');
        Route::get('/crear',                   [NotificacionController::class, 'create'])->name('create');
        Route::post('/',                       [NotificacionController::class, 'store'])->name('store');
        Route::post('/{notificacion}/leer',     [NotificacionController::class, 'marcarLeida'])->name('leer');
        Route::post('/{notificacion}/responder', [NotificacionController::class, 'responder'])->name('responder');
        Route::get('/{notificacion}/documento',  [NotificacionController::class, 'verDocumento'])->name('documento');
    });
    Route::get('/api/notificaciones/no-leidas', [NotificacionController::class, 'cantidadNoLeidas'])->name('notificaciones.no-leidas');

    Route::get('/documentos/exportar/excel', [DocumentoController::class, 'exportarExcel'])->name('documentos.exportar.excel');
    Route::get('/documentos/exportar/pdf',   [DocumentoController::class, 'exportarPdf'])->name('documentos.exportar.pdf');
    Route::resource('documentos', DocumentoController::class);
    Route::get('/documentos/{documento}/descargar', [DocumentoController::class, 'descargar'])->name('documentos.descargar');

    Route::prefix('reportes')->name('reportes.')->group(function () {
        Route::get('/ausentismo',                [ReporteAusentismoController::class, 'index'])->name('ausentismo');
        Route::get('/ausentismo/exportar-pdf',   [ReporteAusentismoController::class, 'exportarPdf'])->name('ausentismo.pdf');
        Route::get('/ausentismo/exportar-excel', [ReporteAusentismoController::class, 'exportarExcel'])->name('ausentismo.excel');
    });

    Route::middleware('solo.admin')->group(function () {
        Route::get('/auditoria',                 [AuditoriaController::class, 'index'])->name('auditoria.index');
        Route::get('/auditoria/{auditoria}',     [AuditoriaController::class, 'show'])->name('auditoria.show');
        Route::get('/backup',                    [BackupController::class, 'index'])->name('backup.index');
        Route::post('/backup/realizar',          [BackupController::class, 'realizar'])->name('backup.realizar');
        Route::get('/backup/{backup}/descargar', [BackupController::class, 'descargar'])->name('backup.descargar');
    });

    // ── Etapa 2 ───────────────────────────────────────────────────────────────
    Route::resource('alumnos', AlumnoController::class);
    Route::resource('inscripciones', InscripcionController::class)->only(['index', 'create', 'store', 'destroy'])->parameters(['inscripciones' => 'inscripcion']);

    Route::prefix('asistencia-alumnos')->name('asistencia-alumnos.')->group(function () {
        Route::get('/dashboard',        [AsistenciaAlumnoController::class, 'dashboard'])->name('dashboard');
        Route::get('/crear',            [AsistenciaAlumnoController::class, 'create'])->name('create');
        Route::post('/',                [AsistenciaAlumnoController::class, 'store'])->name('store');
        Route::get('/',                 [AsistenciaAlumnoController::class, 'index'])->name('index');
        Route::get('/reporte/{alumno}', [AsistenciaAlumnoController::class, 'reportePorAlumno'])->name('reporte');
    });

    Route::get('/dashboard-educativo', [DashboardEducativoController::class, 'index'])->name('dashboard.educativo');

    Route::get('/calificaciones/alumno/{alumno}',                        [CalificacionController::class, 'porAlumno']);
    Route::get('/calificaciones/promedio/{alumno}/{seccion}/{trimestre}', [CalificacionController::class, 'promedioAlumno']);
    Route::resource('calificaciones', CalificacionController::class)->parameters(['calificaciones' => 'calificacion']);

    Route::get('/boletines/alumno/{alumno}',               [BoletinController::class, 'porAlumno']);
    Route::get('/boletines/seccion/{seccion}/{trimestre}',  [BoletinController::class, 'porSeccion']);
    Route::get('/boletines/{boletin}/pdf',                  [BoletinController::class, 'descargarPdf'])->name('boletines.pdf');
    Route::resource('boletines', BoletinController::class)->parameters(['boletines' => 'boletin']);

    // ── Etapa 3: Comunicados staff ────────────────────────────────────────────
    Route::resource('comunicados', ComunicadoController::class)->only(['index', 'create', 'store', 'show', 'destroy']);
    Route::post('/comunicados/{comunicado}/publicar',         [ComunicadoController::class, 'publicar'])->name('comunicados.publicar');
    Route::get('/comunicados/{comunicado}/descargar-adjunto', [ComunicadoController::class, 'descargarAdjunto'])->name('comunicados.descargar-adjunto');

    // ── Etapa 3: Mensajería staff ─────────────────────────────────────────────
    Route::get('/mensajes',           [MensajeController::class, 'index'])->name('mensajes.index');
    Route::post('/mensajes',          [MensajeController::class, 'store'])->name('mensajes.store');
    Route::get('/mensajes/{mensaje}', [MensajeController::class, 'show'])->name('mensajes.show');

    // ── Etapa 3: FCM token staff ──────────────────────────────────────────────
    Route::post('/api/fcm-token',   [FcmTokenController::class, 'store'])->name('fcm-token.store');
    Route::delete('/api/fcm-token', [FcmTokenController::class, 'destroy'])->name('fcm-token.destroy');

    // ── Etapa 4: Gamificación ─────────────────────────────────────────────────
    Route::prefix('juegos')->name('juegos.')->group(function () {
        Route::get('/galeria',          [JuegoController::class, 'galeria'])->name('galeria');
        Route::get('/{juego}/jugar',    [JuegoController::class, 'jugar'])->name('jugar');
        Route::get('/panel-docente',    [JuegoController::class, 'panelDocente'])->name('panel-docente');
        Route::get('/panel-director',   [JuegoController::class, 'panelDirector'])->name('panel-director');
        Route::post('/habilitar',       [HabilitacionJuegoController::class, 'toggle'])->name('habilitar');
        Route::post('/progreso',        [ProgresoJuegoController::class, 'store'])->name('progreso.store');
        Route::get('/reporte/{alumno}', [ProgresoJuegoController::class, 'reporte'])->name('reporte');
    });
});

// ── API Sanctum ───────────────────────────────────────────────────────────────
Route::middleware('auth:sanctum')->prefix('api/v1')->name('api.')->group(function () {
    Route::get('/auth/me',      [AuthController::class, 'me'])->name('me');
    Route::post('/auth/logout', [AuthController::class, 'logout'])->name('logout');
});