<?php

namespace Tests\Feature;

use App\Models\AsistenciaPersonal;
use App\Models\Personal;
use App\Models\Role;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class AsistenciaPersonalTest extends TestCase
{
    use RefreshDatabase;

    private User $secretario;
    private Personal $personal1;
    private Personal $personal2;

    protected function setUp(): void
    {
        parent::setUp();

        $rolSecretario = Role::create(['nombre' => 'SECRETARIO']);
        Role::firstOrCreate(['nombre' => 'DOCENTE']);

        $this->secretario = User::factory()->create([
            'role_id' => $rolSecretario->id,
            'activo'  => true,
        ]);

        $this->personal1 = Personal::factory()->create(['situacion_revista' => 'activo']);
        $this->personal2 = Personal::factory()->create(['situacion_revista' => 'activo']);
    }

    // ── Registro masivo ───────────────────────────────────────────────────────

    public function test_secretario_puede_registrar_asistencia_masiva(): void
    {
        $response = $this->actingAs($this->secretario)
            ->post('/asistencia', [
                'fecha'       => today()->toDateString(),
                'asistencias' => [
                    ['personal_id' => $this->personal1->id, 'estado' => 'presente',  'observacion' => null],
                    ['personal_id' => $this->personal2->id, 'estado' => 'ausente', 'observacion' => 'Sin aviso'],
                ],
            ]);

        $response->assertRedirect();

        $this->assertDatabaseHas('asistencia_personal', [
            'personal_id' => $this->personal1->id,
            'estado'      => 'presente',
        ]);

        $this->assertDatabaseHas('asistencia_personal', [
            'personal_id' => $this->personal2->id,
            'estado'      => 'ausente',
        ]);
    }

    public function test_no_se_puede_registrar_asistencia_con_fecha_futura(): void
    {
        $response = $this->actingAs($this->secretario)
            ->post('/asistencia', [
                'fecha'       => now()->addDays(1)->toDateString(),
                'asistencias' => [
                    ['personal_id' => $this->personal1->id, 'estado' => 'presente'],
                ],
            ]);

        $response->assertSessionHasErrors('fecha');
    }

    public function test_estado_invalido_es_rechazado(): void
    {
        $response = $this->actingAs($this->secretario)
            ->post('/asistencia', [
                'fecha'       => today()->toDateString(),
                'asistencias' => [
                    ['personal_id' => $this->personal1->id, 'estado' => 'volando'],
                ],
            ]);

        $response->assertSessionHasErrors('asistencias.0.estado');
    }

    // ── updateOrCreate: no duplica registros ──────────────────────────────────

    public function test_registrar_asistencia_dos_veces_en_el_mismo_dia_actualiza_en_lugar_de_duplicar(): void
    {
        $fecha = today()->toDateString();

        // Primera carga
        $this->actingAs($this->secretario)->post('/asistencia', [
            'fecha'       => $fecha,
            'asistencias' => [
                ['personal_id' => $this->personal1->id, 'estado' => 'presente'],
            ],
        ]);

        // Verificar que se creó el primer registro
        $this->assertDatabaseHas('asistencia_personal', [
            'personal_id' => $this->personal1->id,
            'estado'      => 'presente',
        ]);

        // Segunda carga del mismo día con estado diferente
        $this->actingAs($this->secretario)->post('/asistencia', [
            'fecha'       => $fecha,
            'asistencias' => [
                ['personal_id' => $this->personal1->id, 'estado' => 'franco'],
            ],
        ]);

        // Solo debe haber UN registro para este personal en esta fecha
        $count = AsistenciaPersonal::where('personal_id', $this->personal1->id)
            ->whereDate('fecha', $fecha)
            ->count();

        $this->assertEquals(1, $count);

        // Y debe tener el estado actualizado
        $this->assertDatabaseHas('asistencia_personal', [
            'personal_id' => $this->personal1->id,
            'estado'      => 'franco',
        ]);
    }

    // ── Dashboard ─────────────────────────────────────────────────────────────

    public function test_dashboard_muestra_resumen_del_dia(): void
    {
        $this->actingAs($this->secretario)
            ->get('/asistencia/dashboard')
            ->assertStatus(200);
    }
}