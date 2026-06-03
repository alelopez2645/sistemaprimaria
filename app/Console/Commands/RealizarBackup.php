<?php

namespace App\Console\Commands;

use App\Models\Auditoria;
use App\Models\Backup;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\Crypt;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;

class RealizarBackup extends Command
{
    protected $signature   = 'backup:realizar {--tipo=manual}';
    protected $description = 'Realiza un backup cifrado de la base de datos con AES-256';

    public function handle(): int
    {
        $tipo   = $this->option('tipo');
        $fecha  = now()->format('Y-m-d_H-i-s');
        $nombre = "backup_{$fecha}.sql";
        $ruta   = "backups/{$nombre}.enc";

        $backup = Backup::create([
            'nombre_archivo' => $nombre,
            'ruta'           => $ruta,
            'tipo'           => $tipo,
            'estado'         => 'en_proceso',
            'realizado_por'  => auth()->id() ?? null,
        ]);

        try {
            $contenido = $this->obtenerContenidoBD();

            $contenidoCifrado = Crypt::encryptString($contenido);

            Storage::disk('local')->put($ruta, $contenidoCifrado);

            $tamaño = strlen($contenidoCifrado);
            $hash   = hash('sha256', $contenidoCifrado);

            $backup->update([
                'estado'       => 'completado',
                'tamaño_bytes' => $tamaño,
                'hash_sha256'  => $hash,
            ]);

            Auditoria::registrar('backup', 'realizar_backup', $backup->id, null, [
                'nombre'  => $nombre,
                'tipo'    => $tipo,
                'tamaño'  => $tamaño,
                'cifrado' => 'AES-256-CBC',
                'hash'    => $hash,
            ]);

            $this->info("Backup completado: {$nombre} ({$tamaño} bytes)");
            return self::SUCCESS;

        } catch (\Throwable $e) {
            $backup->update([
                'estado'        => 'fallido',
                'detalle_error' => $e->getMessage(),
            ]);
            $this->error('Backup fallido: ' . $e->getMessage());
            return self::FAILURE;
        }
    }

    private function obtenerContenidoBD(): string
    {
        $driver = config('database.default');

        if ($driver === 'sqlite') {
            $dbPath = config('database.connections.sqlite.database');

            if ($dbPath === ':memory:' || ! file_exists((string) $dbPath)) {
                return $this->volcarSqliteEnMemoria();
            }

            return file_get_contents($dbPath);
        }

        $host     = config('database.connections.mysql.host');
        $port     = config('database.connections.mysql.port', 3306);
        $database = config('database.connections.mysql.database');
        $username = config('database.connections.mysql.username');
        $password = config('database.connections.mysql.password');

        $cmd = sprintf(
            'mysqldump --host=%s --port=%s --user=%s --password=%s %s 2>&1',
            escapeshellarg($host),
            escapeshellarg($port),
            escapeshellarg($username),
            escapeshellarg($password),
            escapeshellarg($database)
        );

        $output = shell_exec($cmd);

        if ($output === null || str_contains($output, 'Error')) {
            throw new \RuntimeException('mysqldump falló: ' . ($output ?? 'Sin salida'));
        }

        return $output;
    }

    private function volcarSqliteEnMemoria(): string
    {
        $tablas = DB::select("SELECT name FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%'");
        $sql    = "-- Backup generado: " . now()->toDateTimeString() . "\n\n";

        foreach ($tablas as $tabla) {
            $nombre = $tabla->name;
            $filas  = DB::table($nombre)->get();
            $sql   .= "-- Tabla: {$nombre}\n";

            foreach ($filas as $fila) {
                $valores = collect((array) $fila)
                    ->map(fn ($v) => $v === null ? 'NULL' : "'" . addslashes((string) $v) . "'")
                    ->implode(', ');
                $sql .= "INSERT INTO {$nombre} VALUES ({$valores});\n";
            }
            $sql .= "\n";
        }

        return $sql;
    }
}