<?php

namespace App\Auth;

use App\Models\Tutor;
use App\Models\User;
use Illuminate\Auth\EloquentUserProvider;
use Illuminate\Contracts\Auth\Authenticatable;

/**
 * Provider combinado User + Tutor.
 *
 * Funciona con el guard 'web' estándar (SessionGuard de Laravel, sin modificar).
 * La distinción entre User y Tutor se hace usando el prefijo "tutor_" en el
 * identificador que Tutor::getAuthIdentifier() devuelve.
 *
 * Flujo:
 *   1. Tutor hace login → getAuthIdentifier() = "tutor_3" → se guarda en sesión
 *   2. Próximo request → sesión tiene "tutor_3" → retrieveById("tutor_3")
 *   3. Este provider detecta el prefijo → Tutor::find(3) → devuelve instancia Tutor
 *   4. EsTutor middleware → auth()->user() instanceof Tutor → true → OK
 */
class CombinedUserProvider extends EloquentUserProvider
{
    /**
     * Recuperar usuario por identificador de sesión.
     * "tutor_3" → Tutor::find(3)
     * "3" o 3   → User::find(3)
     */
    public function retrieveById($identifier): ?Authenticatable
    {
        if (is_string($identifier) && str_starts_with($identifier, 'tutor_')) {
            $tutorId = (int) substr($identifier, 6);
            return Tutor::find($tutorId);
        }

        return User::find($identifier);
    }

    /**
     * Recuperar por credenciales (login real).
     * Busca en users primero, luego en tutores.
     */
    public function retrieveByCredentials(array $credentials): ?Authenticatable
    {
        $user = parent::retrieveByCredentials($credentials);
        if ($user) {
            return $user;
        }

        $email = $credentials['email'] ?? null;
        if (! $email) {
            return null;
        }

        return Tutor::where('email', $email)->first();
    }

    /**
     * Recuperar por token "remember me".
     */
    public function retrieveByToken($identifier, $token): ?Authenticatable
    {
        // Limpiar prefijo si existe
        if (is_string($identifier) && str_starts_with($identifier, 'tutor_')) {
            $id = (int) substr($identifier, 6);
            return Tutor::where('id', $id)
                ->where('remember_token', $token)
                ->first();
        }

        return parent::retrieveByToken($identifier, $token);
    }

    /**
     * Validar credenciales del usuario.
     * Tutor usa 'password' estándar bcrypt como User.
     */
    public function validateCredentials(Authenticatable $user, array $credentials): bool
    {
        return parent::validateCredentials($user, $credentials);
    }
}
