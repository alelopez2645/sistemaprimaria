<?php

namespace App\Services;

use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Crypt;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;

/**
 * Servicio para encriptación de archivos sensibles (documentos, licencias, adjuntos).
 *
 * Usa cifrado AES-256-CBC del APP_KEY de Laravel (Crypt facade).
 * Los archivos se almacenan encriptados en el disco 'private'
 * (storage/app/private/) junto a un .meta con nombre, mime y hash.
 */
class EncriptacionService
{
    private const DISK          = 'private';
    private const BASE_PATH     = 'encrypted';

    // ── Encriptar y guardar ──────────────────────────────────────────────────

    /**
     * @return array{ruta: string, hash: string, tamano: int}
     */
    public function encriptarYAlmacenar(UploadedFile $archivo, string $modulo, ?string $nombreOriginal = null): array
    {
        $nombreOriginal = $nombreOriginal ?? $archivo->getClientOriginalName();

        // Nombre único en disco (no expone el nombre real)
        $nombreUnico = Str::random(40) . '.' . $archivo->getClientOriginalExtension();
        $ruta        = self::BASE_PATH . "/{$modulo}/{$nombreUnico}";

        $contenido          = file_get_contents($archivo->getRealPath());
        $contenidoCifrado   = Crypt::encryptString($contenido);

        Storage::disk(self::DISK)->put($ruta, $contenidoCifrado);

        $hash = hash('sha256', $contenidoCifrado);

        // Guardar metadata en archivo .meta contiguo
        $meta = [
            'nombre_original' => $nombreOriginal,
            'hash'            => $hash,
            'tamano'          => filesize($archivo->getRealPath()),
            'mime_type'       => $archivo->getMimeType(),
            'encriptado_en'   => now()->toIso8601String(),
            'modulo'          => $modulo,
        ];

        Storage::disk(self::DISK)->put($this->rutaMeta($ruta), json_encode($meta));

        return [
            'ruta'   => $ruta,
            'hash'   => $hash,
            'tamano' => filesize($archivo->getRealPath()),
        ];
    }

    // ── Desencriptar para descarga ───────────────────────────────────────────

    /**
     * @return array{contenido: string, nombre: string, mime_type: string}
     * @throws \Exception si el archivo no existe o la integridad falló
     */
    public function desencriptarParaDescargar(string $ruta): array
    {
        if (! Storage::disk(self::DISK)->exists($ruta)) {
            throw new \Exception("Archivo encriptado no encontrado: {$ruta}");
        }

        $contenidoCifrado = Storage::disk(self::DISK)->get($ruta);

        // ── CORRECCIÓN: derivar ruta .meta con pathinfo en lugar de str_replace ──
        $rutaMeta = $this->rutaMeta($ruta);
        $meta     = [];

        if (Storage::disk(self::DISK)->exists($rutaMeta)) {
            $meta = json_decode(Storage::disk(self::DISK)->get($rutaMeta), true) ?? [];
        }

        // Verificar integridad si hay hash en metadata
        if (! empty($meta['hash'])) {
            if (hash('sha256', $contenidoCifrado) !== $meta['hash']) {
                throw new \Exception("Integridad del archivo comprometida: hash SHA-256 no coincide.");
            }
        }

        $contenido = Crypt::decryptString($contenidoCifrado);

        return [
            'contenido' => $contenido,
            'nombre'    => $meta['nombre_original'] ?? basename($ruta),
            'mime_type' => $meta['mime_type']       ?? 'application/octet-stream',
        ];
    }

    // ── Eliminar ─────────────────────────────────────────────────────────────

    public function eliminar(string $ruta): void
    {
        Storage::disk(self::DISK)->delete($ruta);

        $rutaMeta = $this->rutaMeta($ruta);
        if (Storage::disk(self::DISK)->exists($rutaMeta)) {
            Storage::disk(self::DISK)->delete($rutaMeta);
        }
    }

    // ── Metadata ─────────────────────────────────────────────────────────────

    public function obtenerMetadata(string $ruta): ?array
    {
        $rutaMeta = $this->rutaMeta($ruta);

        if (! Storage::disk(self::DISK)->exists($rutaMeta)) {
            return null;
        }

        return json_decode(Storage::disk(self::DISK)->get($rutaMeta), true);
    }

    // ── Helper privado ───────────────────────────────────────────────────────

    /**
     * Construye la ruta del archivo .meta a partir de la ruta del archivo cifrado.
     * CORRECCIÓN: usa pathinfo() en lugar de str_replace encadenados,
     * soportando cualquier extensión (.pdf, .jpg, .png, etc.).
     */
    private function rutaMeta(string $ruta): string
    {
        $dir      = pathinfo($ruta, PATHINFO_DIRNAME);
        $filename = pathinfo($ruta, PATHINFO_FILENAME);   // sin extensión

        return $dir . '/' . $filename . '.meta';
    }
}