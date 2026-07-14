@echo off
setlocal enabledelayedexpansion
title Sistema de Gestion Escolar - Launcher

REM ============================================================
REM  Iniciar Sistema de Gestion Escolar Primaria - Modo Desarrollo
REM ============================================================
REM
REM  Este script abre 4 ventanas:
REM    1. Servidor Laravel   (php artisan serve)
REM    2. Vite dev server    (npm run dev)
REM    3. Queue worker       (php artisan queue:work)
REM    4. Scheduler          (php artisan schedule:work)
REM       -> necesario para el backup automatico de las 02:00hs
REM          y la limpieza semanal de backups (ver Kernel.php)
REM
REM  Requisitos previos (solo una vez):
REM    - Laragon corriendo con MySQL iniciado
REM    - composer install
REM    - npm install
REM    - php artisan migrate
REM
REM  Para detener: cerrar las 4 ventanas o presionar Ctrl+C en cada una.
REM ============================================================

cd /d "%~dp0"

echo.
echo ============================================================
echo   Sistema de Gestion Escolar Primaria - Entorno de Desarrollo
echo ============================================================
echo.

REM --- 1. Verificar .env ---
if not exist ".env" (
    if exist ".env.example" (
        echo [AVISO] No existe .env. Copiando desde .env.example...
        copy /y ".env.example" ".env" >nul
        php artisan key:generate
    ) else (
        echo [ERROR] No existe .env ni .env.example. Abortando.
        pause
        exit /b 1
    )
)

REM --- 2. Verificar dependencias PHP ---
if not exist "vendor\" (
    echo [AVISO] No existe la carpeta vendor. Ejecutando composer install...
    call composer install
)

REM --- 3. Verificar dependencias Node ---
if not exist "node_modules\" (
    echo [AVISO] No existe la carpeta node_modules. Ejecutando npm install...
    call npm install
)

REM --- 4. Verificar que MySQL (Laragon) este disponible ---
echo Verificando conexion a MySQL (127.0.0.1:3306)...
powershell -NoProfile -Command "try { (New-Object Net.Sockets.TcpClient).Connect('127.0.0.1', 3306); exit 0 } catch { exit 1 }" >nul 2>&1
if errorlevel 1 (
    echo.
    echo [AVISO] No se pudo conectar a MySQL en el puerto 3306.
    echo         Abri Laragon y hace clic en "Start All" antes de continuar.
    echo.
    pause
) else (
    echo [OK] MySQL responde en el puerto 3306.
)

echo.
echo Iniciando servicios...
echo.

REM --- Terminal 1: Servidor Laravel ---
start "1. Laravel Server - http://127.0.0.1:8000" cmd /k "php artisan serve"
timeout /t 2 /nobreak >nul

REM --- Terminal 2: Vite (frontend dev server) ---
start "2. Vite Dev Server" cmd /k "npm run dev"
timeout /t 1 /nobreak >nul

REM --- Terminal 3: Queue Worker (emails de bienvenida, notificaciones) ---
start "3. Queue Worker" cmd /k "php artisan queue:work --tries=3"
timeout /t 1 /nobreak >nul

REM --- Terminal 4: Scheduler (backup automatico 02:00hs, limpieza semanal) ---
start "4. Scheduler - backup 02:00hs" cmd /k "php artisan schedule:work"

REM --- Esperar a que el servidor Laravel termine de levantar y abrir el navegador ---
echo.
echo Esperando a que el servidor este listo para abrir el navegador...
timeout /t 4 /nobreak >nul
start "" "http://127.0.0.1:8000"

echo.
echo ============================================================
echo   Todo listo!
echo ============================================================
echo.
echo   Backend + Frontend:  http://127.0.0.1:8000
echo   (se abrio automaticamente en tu navegador)
echo.
echo   Se abrieron 4 ventanas:
echo     1. Laravel Server    (no cerrar)
echo     2. Vite Dev Server   (no cerrar)
echo     3. Queue Worker      (emails / notificaciones - no cerrar)
echo     4. Scheduler         (backup automatico 02:00hs - no cerrar)
echo.
echo   Para detener el sistema, cerra las 4 ventanas
echo   (o presiona Ctrl+C en cada una).
echo.
pause