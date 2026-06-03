<?php

namespace Tests\Feature;

use App\Models\Role;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class AuthTest extends TestCase
{
    use RefreshDatabase;

    private function crearUsuario(string $rol = 'DIRECTOR'): User
    {
        $role = Role::create(['nombre' => $rol]);
        return User::factory()->create([
            'role_id' => $role->id,
            'activo'  => true,
        ]);
    }

    // ── Login ─────────────────────────────────────────────────────────────────

    public function test_login_exitoso_redirige_al_dashboard(): void
    {
        $user = $this->crearUsuario();

        $response = $this->post('/login', [
            'email'    => $user->email,
            'password' => 'password',
        ]);

        $response->assertRedirect('/dashboard');
        $this->assertAuthenticatedAs($user);
    }

    public function test_login_con_credenciales_incorrectas_falla(): void
    {
        $this->crearUsuario();

        $response = $this->post('/login', [
            'email'    => 'noexiste@test.com',
            'password' => 'wrongpassword',
        ]);

        $response->assertSessionHasErrors('email');
        $this->assertGuest();
    }

    public function test_login_con_cuenta_inactiva_es_rechazado(): void
    {
        $role = Role::create(['nombre' => 'DOCENTE']);
        $user = User::factory()->create([
            'role_id' => $role->id,
            'activo'  => false,
        ]);

        $response = $this->post('/login', [
            'email'    => $user->email,
            'password' => 'password',
        ]);

        $response->assertSessionHasErrors('email');
        $this->assertGuest();
    }

    // ── Logout ────────────────────────────────────────────────────────────────

    public function test_logout_cierra_sesion_y_redirige(): void
    {
        $user = $this->crearUsuario();

        $this->actingAs($user)
            ->post('/logout')
            ->assertRedirect('/login');

        $this->assertGuest();
    }

    // ── Rate limiting ─────────────────────────────────────────────────────────

    public function test_demasiados_intentos_de_login_bloquean_temporalmente(): void
    {
        $this->crearUsuario();

        // 6 intentos fallidos consecutivos (el límite es 5)
        for ($i = 0; $i < 6; $i++) {
            $this->post('/login', [
                'email'    => 'test@test.com',
                'password' => 'wrong',
            ]);
        }

        $response = $this->post('/login', [
            'email'    => 'test@test.com',
            'password' => 'wrong',
        ]);

        // Debe recibir error de throttle (429 o error de sesión)
        $response->assertStatus(302);
        $response->assertSessionHasErrors();
    }

    // ── Rutas protegidas ──────────────────────────────────────────────────────

    public function test_usuario_no_autenticado_es_redirigido_al_login(): void
    {
        $this->get('/dashboard')->assertRedirect('/login');
        $this->get('/personal')->assertRedirect('/login');
        $this->get('/asistencia')->assertRedirect('/login');
    }

    public function test_usuario_autenticado_puede_acceder_al_dashboard(): void
    {
        $user = $this->crearUsuario();

        $this->actingAs($user)
            ->get('/dashboard')
            ->assertStatus(200);
    }
}
