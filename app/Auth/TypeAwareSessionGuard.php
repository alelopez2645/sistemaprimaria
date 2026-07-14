<?php

namespace App\Auth;

use Illuminate\Auth\SessionGuard;
use Illuminate\Contracts\Auth\Authenticatable;

/**
 * Guard de sesión personalizado que almacena el nombre de clase del modelo
 * junto al ID, permitiendo distinguir entre User y Tutor con el mismo ID numérico.
 *
 * Formato en sesión: "App\Models\User:3" o "App\Models\Tutor:3"
 *
 * Esto resuelve el problema de actingAs($tutor) en tests donde la sesión
 * solo guarda el ID numérico y el provider no sabe si buscar en users o tutores.
 */
class TypeAwareSessionGuard extends SessionGuard
{
    /**
     * Sobreescribe la sesión guardando "ClassName:id" en lugar de solo "id".
     */
    protected function updateSession($id): void
    {
        // Si el user actual ya está establecido, guardar con prefijo de clase
        if ($this->user) {
            $qualifiedId = get_class($this->user) . ':' . $id;
            $this->session->put($this->getName(), $qualifiedId);
            $this->session->migrate(true);
            return;
        }

        parent::updateSession($id);
    }

    /**
     * Cuando se hace login explícito, guardar con clase.
     */
    public function login(Authenticatable $user, $remember = false): void
    {
        // Forzar que $this->user esté disponible para updateSession
        $this->user = $user;

        parent::login($user, $remember);
    }
}
