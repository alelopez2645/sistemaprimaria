<?php

namespace App\Services;

use Illuminate\Support\Facades\Crypt;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;

/**
 * Servicio para encriptación de archivos sensibles (documentos, licencias, adjuntos)
 *
 * Usa cifrado AES-256-CBC del app.php
 * Los archivos se almacenan encriptados en storage/app/encrypted/
 */
class EncriptacionService
{
    private const STORAGE_DISK = 'private';
    private const ENCRYPTED_PATH = 'encrypted';

    /**
     * Encripta y almacena un archivo
     *
     * @param \Illuminate\Http\UploadedFile $archivo Archivo a encriptar
     * @param string $modulo Módulo origen (documentos, licencias, etc)
     * @param string $nombreOriginal Nombre original del archivo (opcional)
     * @return array ['ruta' => string, 'hash' => string, 'tamano' => int]
     */
    public function encriptarYAlmacenar($archivo, string $modulo, string $nombreOriginal = null): array
    {
        // Generar nombre único
        $nombreOriginal = $nombreOriginal ?? $archivo->getClientOriginalName();
        $nombreUnico = Str::random(32) . '.' . $archivo->getClientOriginalExtension();

        // Leer contenido del archivo
        $contenido = file_get_contents($archivo->getRealPath());

        // Encriptar contenido
        $contenidoEncriptado = Crypt::encryptString($contenido);

        // Guardar archivo encriptado con metadata
        $ruta = "{$this->ENCRYPTED_PATH}/{$modulo}/{$nombreUnico}";
        Storage::disk($this->STORAGE_DISK)->put($ruta, $contenidoEncriptado);

        // Generar hash SHA-256 para verificación de integridad
        $hash = hash('sha256', $contenidoEncriptado);

        // Guardar metadata en archivo .meta
        $metaData = [
            'nombre_original'  => $nombreOriginal,
            'hash'            => $hash,
            'tamano'          => filesize($archivo->getRealPath()),
            'mime_type'       => $archivo->getMimeType(),
            'encriptado_en'   => now()->toIso8601String(),
            'modulo'          => $modulo,
        ];

        $rutaMeta = str_replace('.' . $archivo->getClientOriginalExtension(), '.meta', $ruta);
        Storage::disk($this->STORAGE_DISK)->put($rutaMeta, json_encode($metaData));

        return [
            'ruta'   => $ruta,
            'hash'   => $hash,
            'tamano' => filesize($archivo->getRealPath()),
        ];
    }

    /**
     * Desencripta y retorna un archivo para descargar
     *
     * @param string $ruta Ruta del archivo encriptado
     * @return array ['contenido' => string, 'nombre' => string]
     */
    public function desencriptarParaDescargar(string $ruta): array
    {
        if (!Storage::disk($this->STORAGE_DISK)->exists($ruta)) {
            throw new \Exception("Archivo no encontrado: {$ruta}");
        }

        // Obtener metadata
        $rutaMeta = str_replace('.pdf', '.meta', $ruta);
        $rutaMeta = str_replace('.doc', '.meta', $rutaMeta);
        $rutaMeta = str_replace('.docx', '.meta', $rutaMeta);

        $metaData = [];
        if (Storage::disk($this->STORAGE_DISK)->exists($rutaMeta)) {
            $metaData = json_decode(
                Storage::disk($this->STORAGE_DISK)->get($rutaMeta),
                true
            );
        }

        // Obtener archivo encriptado
        $contenidoEncriptado = Storage::disk($this->STORAGE_DISK)->get($ruta);

        // Verificar integridad si existe metadata
        if (!empty($metaData['hash'])) {
            $hashActual = hash('sha256', $contenidoEncriptado);
            if ($hashActual !== $metaData['hash']) {
                throw new \Exception("Integridad del archivo comprometida");
            }
        }

        // Desencriptar
        $contenido = Crypt::decryptString($contenidoEncriptado);

        return [
            'contenido' => $contenido,
            'nombre'    => $metaData['nombre_original'] ?? basename($ruta),
            'mime_type' => $metaData['mime_type'] ?? 'application/octet-stream',
        ];
    }

    /**
     * Elimina un archivo encriptado y su metadata
     *
     * @param string $ruta Ruta del archivo encriptado
     * @return bool
     */
    public function eliminar(string $ruta): bool
    {
        Storage::disk($this->STORAGE_DISK)->delete($ruta);

        // Eliminar metadata asociada
        $rutaMeta = str_replace('.pdf', '.meta', $ruta);
        $rutaMeta = str_replace('.doc', '.meta', $rutaMeta);
        $rutaMeta = str_replace('.docx', '.meta', $rutaMeta);

        if (Storage::disk($this->STORAGE_DISK)->exists($rutaMeta)) {
            Storage::disk($this->STORAGE_DISK)->delete($rutaMeta);
        }

        return true;
    }

    /**
     * Obtiene metadata de un archivo encriptado
     *
     * @param string $ruta Ruta del archivo
     * @return array|null
     */
    public function obtenerMetadata(string $ruta): ?array
    {
        $rutaMeta = str_replace('.pdf', '.meta', $ruta);
        $rutaMeta = str_replace('.doc', '.meta', $rutaMeta);
        $rutaMeta = str_replace('.docx', '.meta', $rutaMeta);

        if (!Storage::disk($this->STORAGE_DISK)->exists($rutaMeta)) {
            return null;
        }

        return json_decode(
            Storage::disk($this->STORAGE_DISK)->get($rutaMeta),
            true
        );
    }
}
