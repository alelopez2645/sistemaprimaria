<?php

namespace App\Services;

use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;

/**
 * Servicio de Push Notifications via Firebase Cloud Messaging (FCM v1 API).
 *
 * Configuración en .env:
 *   FIREBASE_PROJECT_ID=mi-proyecto
 *   FIREBASE_SERVICE_ACCOUNT_JSON=<base64 del JSON de la cuenta de servicio>
 *
 * Obtener el JSON de la cuenta de servicio:
 *   Firebase Console → Configuración del proyecto → Cuentas de servicio
 *   → Generar nueva clave privada → descargar el .json
 *   → base64 del contenido: `base64 -i firebase-key.json`
 */
class FcmService
{
    private string $projectId;
    private array  $serviceAccount;

    public function __construct()
    {
        $this->projectId      = config('firebase.project_id', '');
        $saBase64             = config('firebase.service_account_json', '');
        $this->serviceAccount = $saBase64
            ? (json_decode(base64_decode($saBase64), true) ?? [])
            : [];
    }

    // ── API pública ──────────────────────────────────────────────────────────

    /**
     * Enviar push a un único token.
     */
    public function send(string $token, string $titulo, string $cuerpo, array $data = []): bool
    {
        return $this->sendToMany([$token], $titulo, $cuerpo, $data);
    }

    /**
     * Enviar push a múltiples tokens (máx. 500 por lote, FCM v1 procesa de a uno).
     */
    public function sendToMany(array $tokens, string $titulo, string $cuerpo, array $data = []): bool
    {
        if (empty($tokens) || ! $this->isConfigured()) {
            Log::info('FcmService: no configurado o sin tokens, push omitido.');
            return false;
        }

        $accessToken = $this->getAccessToken();
        if (! $accessToken) return false;

        $url    = "https://fcm.googleapis.com/v1/projects/{$this->projectId}/messages:send";
        $errors = 0;

        foreach ($tokens as $token) {
            $payload = [
                'message' => [
                    'token'        => $token,
                    'notification' => ['title' => $titulo, 'body' => $cuerpo],
                    'data'         => array_map('strval', $data),
                    'webpush'      => [
                        'headers'      => ['Urgency' => 'high'],
                        'notification' => [
                            'title' => $titulo,
                            'body'  => $cuerpo,
                            'icon'  => '/favicon.ico',
                            'badge' => '/favicon.ico',
                        ],
                    ],
                ],
            ];

            try {
                $response = Http::withToken($accessToken)
                    ->timeout(8)
                    ->post($url, $payload);

                if (! $response->successful()) {
                    // Token inválido → desactivarlo para no reintentar
                    if ($response->status() === 404 || str_contains($response->body(), 'UNREGISTERED')) {
                        \App\Models\FcmToken::where('token', $token)->update(['activo' => false]);
                    }
                    Log::warning('FCM send error', [
                        'status' => $response->status(),
                        'body'   => substr($response->body(), 0, 200),
                    ]);
                    $errors++;
                }
            } catch (\Throwable $e) {
                Log::error('FCM exception: ' . $e->getMessage());
                $errors++;
            }
        }

        return $errors === 0;
    }

    // ── Helpers privados ──────────────────────────────────────────────────────

    public function isConfigured(): bool
    {
        return ! empty($this->projectId)
            && ! empty($this->serviceAccount['client_email'] ?? '')
            && ! empty($this->serviceAccount['private_key'] ?? '');
    }

    private function getAccessToken(): ?string
    {
        return Cache::remember('fcm_oauth2_access_token', 3500, function () {
            return $this->generateAccessToken();
        });
    }

    private function generateAccessToken(): ?string
    {
        $email      = $this->serviceAccount['client_email'] ?? null;
        $privateKey = $this->serviceAccount['private_key']  ?? null;

        if (! $email || ! $privateKey) {
            Log::error('FcmService: credenciales de Firebase faltantes.');
            return null;
        }

        $now = time();

        $header = self::b64url(json_encode(['alg' => 'RS256', 'typ' => 'JWT']));
        $claims = self::b64url(json_encode([
            'iss'   => $email,
            'scope' => 'https://www.googleapis.com/auth/firebase.messaging',
            'aud'   => 'https://oauth2.googleapis.com/token',
            'iat'   => $now,
            'exp'   => $now + 3600,
        ]));

        $signingInput = "{$header}.{$claims}";
        $signature    = '';

        if (! openssl_sign($signingInput, $signature, $privateKey, OPENSSL_ALGO_SHA256)) {
            Log::error('FcmService: no se pudo firmar el JWT.');
            return null;
        }

        $jwt = $signingInput . '.' . self::b64url($signature);

        try {
            $response = Http::asForm()
                ->timeout(10)
                ->post('https://oauth2.googleapis.com/token', [
                    'grant_type' => 'urn:ietf:params:oauth:grant-type:jwt-bearer',
                    'assertion'  => $jwt,
                ]);

            if ($response->successful()) {
                return $response->json('access_token');
            }

            Log::error('FcmService: error al obtener access_token', ['body' => $response->body()]);
            return null;
        } catch (\Throwable $e) {
            Log::error('FcmService JWT exchange exception: ' . $e->getMessage());
            return null;
        }
    }

    private static function b64url(string $data): string
    {
        return rtrim(strtr(base64_encode($data), '+/', '-_'), '=');
    }
}
