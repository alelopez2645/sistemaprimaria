<?php

use App\Http\Middleware\SoloAdminDirector;
use Illuminate\Foundation\Application;
use Illuminate\Foundation\Configuration\Exceptions;
use Illuminate\Foundation\Configuration\Middleware;

return Application::configure(basePath: dirname(__DIR__))
    ->withRouting(
        web: __DIR__ . '/../routes/web.php',
        api: __DIR__ . '/../routes/api.php',
        commands: __DIR__ . '/../routes/console.php',
        health: '/up',
    )
    ->withMiddleware(function (Middleware $middleware) {
        // Middleware de Inertia (necesario para Inertia.js)
        $middleware->web(append: [
            \App\Http\Middleware\HandleInertiaRequests::class,
            \Illuminate\Http\Middleware\AddLinkHeadersForPreloadedAssets::class,
        ]);

        // Alias de middleware personalizados
        $middleware->alias([
            // 'solo.admin' es usado en web.php para proteger auditoría y backup
            'solo.admin' => SoloAdminDirector::class,
        ]);
    })
    ->withExceptions(function (Exceptions $exceptions) {
        //
    })->create();