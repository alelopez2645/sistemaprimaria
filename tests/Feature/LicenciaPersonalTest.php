<?php

namespace Tests\Feature;

use App\Models\LicenciaPersonal;
use App\Models\Personal;
use App\Models\Role;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class LicenciaPersonalTest extends TestCase
{
    use RefreshDatabase;

    private User $director;
    private User $secretario;
    private User $docente;
    private Personal $personal;

    protected function setUp(): void
    {
        parent::setUp();

        $rolDirector   = Role::create(['nombre' => 'DIRECTOR']);
        $rolSecretario = Role::create(['nombre' => 'SECRETARIO']);
        $rolDocente    = Role::create(['nombre' => 'DOCENTE']);

        $this->director   = User::factory()->create(['role_id' => $rolDirector->id,   'activo' => true]);
        $this->secretario = User::factory()->create(['role_id' => $rolSecretario->id, 'activo' => true]);
        $this->docente    = User::factory()->create(['role_id' => $rolDocente->id,    'activo' => true]);

        $this->personal = Personal::factory()->create(['situacion_revista' => 'activo']);
    }

    // ── Creación de solicitud ─────────────────────────────────────────────────

    public function test_secretario_puede_solicitar_licencia(): void
    {
        $response = $this->actingAs($this->secretario)
            ->post('/licencias', [
                'personal_id'  => $this->personal->id,
                'tipo'         => 'con_goce',
                'fecha_inicio' => '2026-07-01',
                'fecha_fin'    => '2026-07-05',
                'motivo'       => 'Motivo de prueba válido',
            ]);

        $response->assertRedirect('/licencias');

        $this->assertDatabaseHas('licencias_personal', [
            'personal_id' => $this->personal->id,
            'estado'      => 'solicitada',
            'tipo'        => 'con_goce',
        ]);
    }

    public function test_fecha_fin_anterior_a_inicio_es_rechazada(): void
    {
        $response = $this->actingAs($this->secretario)
            ->post('/licencias', [
                'personal_id'  => $this->personal->id,
                'tipo'         => 'con_goce',
                'fecha_inicio' => '2026-07-10',
                'fecha_fin'    => '2026-07-05', // anterior al inicio
                'motivo'       => 'Motivo de prueba',
            ]);

        $response->assertSessionHasErrors('fecha_fin');
    }

    // ── Flujo de aprobación ───────────────────────────────────────────────────

    public function test_director_puede_aprobar_licencia(): void
    {
        $licencia = LicenciaPersonal::factory()->create([
            'personal_id'    => $this->personal->id,
            'estado'         => 'solicitada',
            'solicitada_por' => $this->secretario->id,
        ]);

        $this->actingAs($this->director)
            ->post("/licencias/{$licencia->id}/aprobar")
            ->assertRedirect('/licencias');

        $this->assertDatabaseHas('licencias_personal', [
            'id'     => $licencia->id,
            'estado' => 'aprobada',
        ]);

        // El personal pasa a situacion_revista = licencia
        $this->assertDatabaseHas('personal', [
            'id'                => $this->personal->id,
            'situacion_revista' => 'licencia',
        ]);
    }

    public function test_secretario_no_puede_aprobar_licencia(): void
    {
        $licencia = LicenciaPersonal::factory()->create([
            'personal_id'    => $this->personal->id,
            'estado'         => 'solicitada',
            'solicitada_por' => $this->secretario->id,
        ]);

        $this->actingAs($this->secretario)
            ->post("/licencias/{$licencia->id}/aprobar")
            ->assertStatus(403);
    }

    public function test_director_puede_rechazar_licencia_con_motivo(): void
    {
        $licencia = LicenciaPersonal::factory()->create([
            'personal_id'    => $this->personal->id,
            'estado'         => 'solicitada',
            'solicitada_por' => $this->secretario->id,
        ]);

        $this->actingAs($this->director)
            ->post("/licencias/{$licencia->id}/rechazar", [
                'motivo_rechazo' => 'No hay reemplazante disponible.',
            ])
            ->assertRedirect('/licencias');

        $this->assertDatabaseHas('licencias_personal', [
            'id'             => $licencia->id,
            'estado'         => 'rechazada',
            'motivo_rechazo' => 'No hay reemplazante disponible.',
        ]);
    }

    public function test_rechazar_sin_motivo_falla(): void
    {
        $licencia = LicenciaPersonal::factory()->create([
            'personal_id'    => $this->personal->id,
            'estado'         => 'solicitada',
            'solicitada_por' => $this->secretario->id,
        ]);

        $this->actingAs($this->director)
            ->post("/licencias/{$licencia->id}/rechazar", [
                'motivo_rechazo' => '', // vacío
            ])
            ->assertSessionHasErrors('motivo_rechazo');
    }

    public function test_no_se_puede_aprobar_una_licencia_ya_procesada(): void
    {
        $licencia = LicenciaPersonal::factory()->create([
            'personal_id'    => $this->personal->id,
            'estado'         => 'aprobada', // ya procesada
            'solicitada_por' => $this->secretario->id,
        ]);

        $this->actingAs($this->director)
            ->post("/licencias/{$licencia->id}/aprobar")
            ->assertRedirect()
            ->assertSessionHas('error');
    }
}
