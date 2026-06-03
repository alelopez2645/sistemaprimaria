<?php

namespace Tests\Feature;

use App\Models\Personal;
use App\Models\Role;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class PersonalTest extends TestCase
{
    use RefreshDatabase;

    private User $director;
    private User $secretario;
    private User $docente;

    protected function setUp(): void
    {
        parent::setUp();

        $rolDirector   = Role::create(['nombre' => 'DIRECTOR']);
        $rolSecretario = Role::create(['nombre' => 'SECRETARIO']);
        $rolDocente    = Role::create(['nombre' => 'DOCENTE']);

        $this->director   = User::factory()->create(['role_id' => $rolDirector->id,   'activo' => true]);
        $this->secretario = User::factory()->create(['role_id' => $rolSecretario->id, 'activo' => true]);
        $this->docente    = User::factory()->create(['role_id' => $rolDocente->id,    'activo' => true]);
    }

    // ── Listado ───────────────────────────────────────────────────────────────

    public function test_director_puede_ver_listado_de_personal(): void
    {
        $this->actingAs($this->director)
            ->get('/personal')
            ->assertStatus(200);
    }

    public function test_docente_no_puede_ver_listado_de_personal(): void
    {
        $this->actingAs($this->docente)
            ->get('/personal')
            ->assertStatus(403);
    }

    // ── Creación ──────────────────────────────────────────────────────────────

    public function test_director_puede_crear_personal(): void
    {
        $rolDocente = Role::where('nombre', 'DOCENTE')->first();

        $response = $this->actingAs($this->director)
            ->post('/personal', [
                'nombre'        => 'María',
                'apellido'      => 'González',
                'dni'           => '30111222',
                'email'         => 'mgonzalez@escuela.edu.ar',
                'tipo'          => 'docente',
                'titulo'        => 'Profesora de Matemáticas',
                'fecha_ingreso' => '2024-03-01',
                'role_id'       => $rolDocente->id,
            ]);

        $response->assertRedirect('/personal');
        $this->assertDatabaseHas('personal', ['dni' => '30111222']);
        $this->assertDatabaseHas('users', ['email' => 'mgonzalez@escuela.edu.ar']);
    }

    public function test_legajo_se_genera_automaticamente(): void
    {
        $rolDocente = Role::where('nombre', 'DOCENTE')->first();

        $this->actingAs($this->director)->post('/personal', [
            'nombre'        => 'Juan',
            'apellido'      => 'Pérez',
            'dni'           => '31222333',
            'email'         => 'jperez@escuela.edu.ar',
            'tipo'          => 'docente',
            'titulo'        => 'Profesor',
            'fecha_ingreso' => '2024-03-01',
            'role_id'       => $rolDocente->id,
        ]);

        $personal = Personal::where('dni', '31222333')->first();
        $this->assertNotNull($personal->legajo);
        $this->assertStringStartsWith('LEG', $personal->legajo);
    }

    public function test_no_se_puede_crear_personal_con_dni_duplicado(): void
    {
        $rolDocente = Role::where('nombre', 'DOCENTE')->first();

        // Crear el primero
        Personal::factory()->create(['dni' => '99999999']);

        $response = $this->actingAs($this->director)
            ->post('/personal', [
                'nombre'        => 'Ana',
                'apellido'      => 'López',
                'dni'           => '99999999', // duplicado
                'email'         => 'alopez@escuela.edu.ar',
                'tipo'          => 'docente',
                'titulo'        => 'Profesora',
                'fecha_ingreso' => '2024-03-01',
                'role_id'       => $rolDocente->id,
            ]);

        $response->assertSessionHasErrors('dni');
    }

    public function test_secretario_puede_crear_personal(): void
    {
        $rolDocente = Role::where('nombre', 'DOCENTE')->first();

        $response = $this->actingAs($this->secretario)
            ->post('/personal', [
                'nombre'        => 'Carlos',
                'apellido'      => 'Ruiz',
                'dni'           => '28333444',
                'email'         => 'cruiz@escuela.edu.ar',
                'tipo'          => 'no_docente',
                'cargo'         => 'Auxiliar',
                'fecha_ingreso' => '2024-03-01',
                'role_id'       => $rolDocente->id,
            ]);

        $response->assertRedirect('/personal');
    }

    public function test_docente_no_puede_crear_personal(): void
    {
        $rolDocente = Role::where('nombre', 'DOCENTE')->first();

        $response = $this->actingAs($this->docente)
            ->post('/personal', [
                'nombre'        => 'Pedro',
                'apellido'      => 'Silva',
                'dni'           => '22444555',
                'email'         => 'psilva@escuela.edu.ar',
                'tipo'          => 'docente',
                'titulo'        => 'Profesor',
                'fecha_ingreso' => '2024-03-01',
                'role_id'       => $rolDocente->id,
            ]);

        $response->assertStatus(403);
    }

    // ── Desactivación ─────────────────────────────────────────────────────────

    public function test_solo_director_puede_desactivar_personal(): void
    {
        $personal = Personal::factory()->create(['situacion_revista' => 'activo']);

        // Secretario no puede
        $this->actingAs($this->secretario)
            ->delete("/personal/{$personal->id}")
            ->assertStatus(403);

        // Director sí puede
        $this->actingAs($this->director)
            ->delete("/personal/{$personal->id}")
            ->assertRedirect('/personal');

        $this->assertDatabaseHas('personal', [
            'id'                => $personal->id,
            'situacion_revista' => 'jubilado',
        ]);
    }
}
