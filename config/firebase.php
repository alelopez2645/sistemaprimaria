<?php

return [
    /*
    |--------------------------------------------------------------------------
    | Firebase Project ID
    |--------------------------------------------------------------------------
    | Se encuentra en Firebase Console → Configuración del proyecto → General.
    | Ejemplo: 'mi-escuela-primaria'
    */
    'project_id' => env('FIREBASE_PROJECT_ID', ''),

    /*
    |--------------------------------------------------------------------------
    | Service Account JSON (base64)
    |--------------------------------------------------------------------------
    | Obtenerlo en Firebase Console → Configuración → Cuentas de servicio
    | → Generar nueva clave privada → descargar el .json
    |
    | Codificarlo en base64 y pegarlo en el .env:
    |   cat firebase-service-account.json | base64 -w 0
    |
    | Nunca commitear el JSON ni el base64 al repositorio.
    */
    'service_account_json' => env('FIREBASE_SERVICE_ACCOUNT_JSON', ''),

    /*
    |--------------------------------------------------------------------------
    | Firebase Web App Config (frontend / portal)
    |--------------------------------------------------------------------------
    | Estas claves son PÚBLICAS (van al browser). Obtenerlas en:
    | Firebase Console → Configuración → General → Tus apps → SDK setup
    */
    'web' => [
        'api_key'            => env('FIREBASE_WEB_API_KEY', ''),
        'auth_domain'        => env('FIREBASE_WEB_AUTH_DOMAIN', ''),
        'project_id'         => env('FIREBASE_PROJECT_ID', ''),
        'storage_bucket'     => env('FIREBASE_WEB_STORAGE_BUCKET', ''),
        'messaging_sender_id'=> env('FIREBASE_WEB_MESSAGING_SENDER_ID', ''),
        'app_id'             => env('FIREBASE_WEB_APP_ID', ''),
        'vapid_key'          => env('FIREBASE_WEB_VAPID_KEY', ''),
    ],
];
