<?php

namespace Tests\Feature;

use App\Models\Auditoria;
use App\Models\Backup;
use App\Models\Role;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Artisan;
use Tests\TestCase;

class BackupYAuditoriaTest extends TestCase
{
    use RefreshDatabase;

    private User $director;
    private User $adminTi;
    private User $docente;

    protected function setUp(): void
    {
        parent::setUp();

        $rolDirector = Role::create(['nombre' => 'DIRECTOR']);
        $rolAdmin    = Role::create(['nombre' => 'ADMIN_TI']);
        $rolDocente  = Role::create(['nombre' => 'DOCENTE']);

        $this->director = User::factory()->create(['role_id' => $rolDirector->id, 'activo' => true]);
        $this->adminTi  = User::factory()->create(['role_id' => $rolAdmin->id,    'activo' => true]);
        $this->docente  = User::factory()->create(['role_id' => $rolDocente->id,  'activo' => true]);
    }

    // ── Backup ────────────────────────────────────────────────────────────────

    public function test_director_puede_ejecutar_backup_manual(): void
    {
        $this->actingAs($this->director)
            ->post('/backup/realizar')
            ->assertRedirect('/backup');

        $this->assertDatabaseHas('backups', ['tipo' => 'manual']);
    }

    public function test_docente_no_puede_acceder_al_panel_de_backup(): void
    {
        $this->actingAs($this->docente)
            ->get('/backup')
            ->assertStatus(403);
    }

    public function test_admin_ti_puede_acceder_al_panel_de_backup(): void
    {
        $this->actingAs($this->adminTi)
            ->get('/backup')
            ->assertStatus(200);
    }

    public function test_comando_artisan_backup_crear_crea_registro(): void
    {
        // Pasar --tipo=automatico igual que lo hace el scheduler
        Artisan::call('backup:realizar', ['--tipo' => 'automatico']);

        $this->assertDatabaseHas('backups', [
            'tipo'   => 'automatico',
            'estado' => 'completado',
        ]);
    }

    public function test_backup_tiene_hash_sha256(): void
    {
        Artisan::call('backup:realizar', ['--tipo' => 'automatico']);

        $backup = Backup::first();
        $this->assertNotNull($backup->hash_sha256);
        $this->assertEquals(64, strlen($backup->hash_sha256));
    }

    // ── Auditoría ─────────────────────────────────────────────────────────────

    public function test_director_puede_ver_panel_de_auditoria(): void
    {
        $this->actingAs($this->director)
            ->get('/auditoria')
            ->assertStatus(200);
    }

    public function test_docente_no_puede_ver_panel_de_auditoria(): void
    {
        $this->actingAs($this->docente)
            ->get('/auditoria')
            ->assertStatus(403);
    }

    public function test_auditoria_registra_correctamente(): void
    {
        Auditoria::registrar('personal', 'crear', 1, null, ['nombre' => 'Test']);

        $this->assertDatabaseHas('auditoria', [
            'modulo' => 'personal',
            'accion' => 'crear',
        ]);
    }

    public function test_auditoria_no_puede_ser_modificada(): void
    {
        $auditoria = Auditoria::create([
            'user_id'          => $this->director->id,
            'modulo'           => 'personal',
            'accion'           => 'crear',
            'registro_id'      => 1,
            'datos_anteriores' => null,
            'datos_nuevos'     => json_encode(['test' => true]),
            'ip'               => '127.0.0.1',
            'user_agent'       => 'test',
        ]);

        $this->expectException(\RuntimeException::class);
        $auditoria->modulo = 'modificado';
        $auditoria->save();
    }

    public function test_auditoria_no_puede_ser_eliminada(): void
    {
        $auditoria = Auditoria::create([
            'user_id'          => $this->director->id,
            'modulo'           => 'personal',
            'accion'           => 'crear',
            'registro_id'      => 1,
            'datos_anteriores' => null,
            'datos_nuevos'     => json_encode(['test' => true]),
            'ip'               => '127.0.0.1',
            'user_agent'       => 'test',
        ]);

        $this->expectException(\RuntimeException::class);
        $auditoria->delete();
    }
}