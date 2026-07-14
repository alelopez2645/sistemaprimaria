<?php

namespace Tests\Feature;

use App\Models\Alumno;
use App\Models\AsistenciaAlumno;
use App\Models\Calificacion;
use App\Models\CicloLectivo;
use App\Models\Inscripcion;
use App\Models\Materia;
use App\Models\Role;
use App\Models\Seccion;
use App\Models\Tutor;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\DB;
use Tests\TestCase;

class Etapa3Test extends TestCase
{
    use RefreshDatabase;

    private User   $tutor;
    private User   $director;
    private Tutor  $tutorModel;
    private Alumno $alumno;
    private Alumno $alumnoAjeno;   // alumno de otro tutor
    private Seccion $seccion;
    private Materia $materia;
    private CicloLectivo $ciclo;

    protected function setUp(): void
    {
        parent::setUp();

        $rolDir    = Role::create(['nombre' => 'DIRECTOR']);
        $rolTutor  = Role::create(['nombre' => 'TUTOR']);
        $rolAlumno = Role::create(['nombre' => 'ALUMNO']);

        $this->director = User::factory()->create(['role_id' => $rolDir->id, 'activo' => true]);

        // Ciclo + sección
        $this->ciclo = CicloLectivo::create([
            'anio'              => 2026,
            'fecha_inicio'      => '2026-03-01',
            'fecha_fin'         => '2026-12-20',
            'estado'            => 'activo',
            'periodos_cerrados' => [],
        ]);
        $this->seccion = Seccion::create([
            'ciclo_lectivo_id' => $this->ciclo->id,
            'grado'            => 4,
            'division'         => 'a',
            'turno'            => 'mañana',
            'capacidad'        => 30,
        ]);
        $this->materia = Materia::create([
            'nombre'          => 'Matemática',
            'horas_semanales' => 5,
            'es_obligatoria'  => true,
        ]);

        // Alumno vinculado al tutor
        $userAlumno   = User::factory()->create(['role_id' => $rolAlumno->id, 'activo' => true]);
        $this->alumno = Alumno::create([
            'user_id'          => $userAlumno->id,
            'legajo'           => 'ALU000001',
            'nombre'           => 'Lucas',
            'apellido'         => 'García',
            'dni'              => '45001001',
            'fecha_nacimiento' => '2015-03-10',
            'activo'           => true,
        ]);
        Inscripcion::create([
            'alumno_id'         => $this->alumno->id,
            'seccion_id'        => $this->seccion->id,
            'fecha_inscripcion' => '2026-03-01',
            'estado'            => 'activa',
        ]);

        // Tutor vinculado al alumno
        $userTutor      = User::factory()->create(['role_id' => $rolTutor->id, 'activo' => true]);
        $this->tutorModel = Tutor::create([
            'user_id'  => $userTutor->id,
            'nombre'   => 'María',
            'apellido' => 'García',
            'dni'      => '32001001',
            'activo'   => true,
        ]);
        $this->tutorModel->alumnos()->attach($this->alumno->id, [
            'es_responsable_principal' => true,
            'vinculo'                  => 'madre',
        ]);
        $this->tutor = $userTutor;

        // Alumno ajeno (sin relación con este tutor)
        $userAjeno        = User::factory()->create(['role_id' => $rolAlumno->id, 'activo' => true]);
        $this->alumnoAjeno = Alumno::create([
            'user_id'          => $userAjeno->id,
            'legajo'           => 'ALU000099',
            'nombre'           => 'Pedro',
            'apellido'         => 'Otro',
            'dni'              => '46999001',
            'fecha_nacimiento' => '2015-01-01',
            'activo'           => true,
        ]);

        // Configuración de asistencia
        DB::table('configuracion_asistencia')->updateOrInsert(
            ['id' => 1],
            ['umbral_porcentaje' => 10, 'umbral_critico' => 20, 'updated_at' => now()]
        );
    }

    // =========================================================================
    // LOGIN / LOGOUT DEL PORTAL
    // =========================================================================

    public function test_tutor_puede_ver_pantalla_de_login(): void
    {
        $this->get('/portal-familias/login')
            ->assertStatus(200);
    }

    public function test_tutor_puede_iniciar_sesion(): void
    {
        $response = $this->post('/portal-familias/login', [
            'email'    => $this->tutor->email,
            'password' => 'password',
        ]);

        $response->assertRedirect('/portal-familias/dashboard');
        $this->assertAuthenticatedAs($this->tutor);
    }

    public function test_credenciales_invalidas_son_rechazadas(): void
    {
        $response = $this->post('/portal-familias/login', [
            'email'    => $this->tutor->email,
            'password' => 'wrong-password',
        ]);

        $response->assertSessionHasErrors(['email']);
        $this->assertGuest();
    }

    public function test_director_no_puede_acceder_al_portal_de_familias(): void
    {
        $response = $this->post('/portal-familias/login', [
            'email'    => $this->director->email,
            'password' => 'password',
        ]);

        $response->assertSessionHasErrors(['email']);
        $this->assertGuest();
    }

    public function test_tutor_puede_cerrar_sesion(): void
    {
        $this->actingAs($this->tutor)
            ->post('/portal-familias/logout')
            ->assertRedirect('/portal-familias/login');

        $this->assertGuest();
    }

    public function test_usuario_no_autenticado_es_redirigido_al_login_del_portal(): void
    {
        $this->get('/portal-familias/dashboard')
            ->assertRedirect('/login'); // Laravel redirige al login general
    }

    // =========================================================================
    // DASHBOARD
    // =========================================================================

    public function test_tutor_puede_ver_su_dashboard(): void
    {
        $this->actingAs($this->tutor)
            ->get('/portal-familias/dashboard')
            ->assertStatus(200);
    }

    public function test_dashboard_muestra_alumnos_vinculados(): void
    {
        $response = $this->actingAs($this->tutor)
            ->get('/portal-familias/dashboard');

        $response->assertStatus(200);
        $response->assertInertia(fn ($page) =>
            $page->has('tutor')
                 ->has('tutor.alumnos')
        );
    }

    // =========================================================================
    // CALIFICACIONES
    // =========================================================================

    public function test_tutor_puede_ver_calificaciones_de_su_alumno(): void
    {
        Calificacion::create([
            'alumno_id'      => $this->alumno->id,
            'materia_id'     => $this->materia->id,
            'seccion_id'     => $this->seccion->id,
            'periodo'        => 'bim1',
            'escala'         => 'numerica',
            'calificacion'   => 8.5,
            'fecha_registro' => now(),
        ]);

        $this->actingAs($this->tutor)
            ->get("/portal-familias/alumno/{$this->alumno->id}/calificaciones")
            ->assertStatus(200);
    }

    public function test_tutor_no_puede_ver_calificaciones_de_alumno_ajeno(): void
    {
        $this->actingAs($this->tutor)
            ->get("/portal-familias/alumno/{$this->alumnoAjeno->id}/calificaciones")
            ->assertStatus(403);
    }

    public function test_calificaciones_agrupadas_por_periodo(): void
    {
        foreach (['bim1', 'bim2'] as $periodo) {
            Calificacion::create([
                'alumno_id'      => $this->alumno->id,
                'materia_id'     => $this->materia->id,
                'seccion_id'     => $this->seccion->id,
                'periodo'        => $periodo,
                'escala'         => 'numerica',
                'calificacion'   => 7.0,
                'fecha_registro' => now(),
            ]);
        }

        $response = $this->actingAs($this->tutor)
            ->get("/portal-familias/alumno/{$this->alumno->id}/calificaciones");

        $response->assertStatus(200);
        $response->assertInertia(fn ($page) =>
            $page->has('calificaciones')
                 ->has('promedioGeneral')
        );
    }

    public function test_calificaciones_conceptuales_se_muestran_correctamente(): void
    {
        Calificacion::create([
            'alumno_id'               => $this->alumno->id,
            'materia_id'              => $this->materia->id,
            'seccion_id'              => $this->seccion->id,
            'periodo'                 => 'bim1',
            'escala'                  => 'conceptual',
            'calificacion_conceptual' => 'MB',
            'fecha_registro'          => now(),
        ]);

        $response = $this->actingAs($this->tutor)
            ->get("/portal-familias/alumno/{$this->alumno->id}/calificaciones");

        $response->assertStatus(200);
        // El promedio solo aplica a escala numérica, así que promedioGeneral = null
        $response->assertInertia(fn ($page) =>
            $page->where('promedioGeneral', null)
        );
    }

    // =========================================================================
    // ASISTENCIAS
    // =========================================================================

    public function test_tutor_puede_ver_asistencias_de_su_alumno(): void
    {
        AsistenciaAlumno::create([
            'alumno_id'  => $this->alumno->id,
            'seccion_id' => $this->seccion->id,
            'fecha'      => today()->format('Y-m-d'),
            'estado'     => 'presente',
        ]);

        $this->actingAs($this->tutor)
            ->get("/portal-familias/alumno/{$this->alumno->id}/asistencias")
            ->assertStatus(200);
    }

    public function test_tutor_no_puede_ver_asistencias_de_alumno_ajeno(): void
    {
        $this->actingAs($this->tutor)
            ->get("/portal-familias/alumno/{$this->alumnoAjeno->id}/asistencias")
            ->assertStatus(403);
    }

    public function test_asistencias_contienen_estadisticas(): void
    {
        AsistenciaAlumno::create([
            'alumno_id'  => $this->alumno->id,
            'seccion_id' => $this->seccion->id,
            'fecha'      => today()->format('Y-m-d'),
            'estado'     => 'presente',
        ]);

        $response = $this->actingAs($this->tutor)
            ->get("/portal-familias/alumno/{$this->alumno->id}/asistencias");

        $response->assertStatus(200);
        $response->assertInertia(fn ($page) =>
            $page->has('estadisticas')
                 ->has('estadisticas.total')
                 ->has('estadisticas.presentes')
                 ->has('estadisticas.porcentajeInasistencias')
        );
    }

    public function test_alerta_critica_se_genera_al_superar_umbral(): void
    {
        // 3 ausencias de 3 total = 100% > 20% (umbral crítico)
        foreach (range(1, 3) as $i) {
            AsistenciaAlumno::create([
                'alumno_id'  => $this->alumno->id,
                'seccion_id' => $this->seccion->id,
                'fecha'      => today()->subDays($i)->format('Y-m-d'),
                'estado'     => 'ausente_injustificado',
            ]);
        }

        $response = $this->actingAs($this->tutor)
            ->get("/portal-familias/alumno/{$this->alumno->id}/asistencias");

        $response->assertStatus(200);
        $response->assertInertia(fn ($page) =>
            $page->where('alerta.nivel', 'critico')
        );
    }

    public function test_sin_ausencias_no_hay_alerta(): void
    {
        AsistenciaAlumno::create([
            'alumno_id'  => $this->alumno->id,
            'seccion_id' => $this->seccion->id,
            'fecha'      => today()->format('Y-m-d'),
            'estado'     => 'presente',
        ]);

        $response = $this->actingAs($this->tutor)
            ->get("/portal-familias/alumno/{$this->alumno->id}/asistencias");

        $response->assertStatus(200);
        $response->assertInertia(fn ($page) =>
            $page->where('alerta', null)
        );
    }

    public function test_alumno_sin_inscripcion_activa_muestra_vista_vacia(): void
    {
        // El alumnoAjeno no tiene inscripción — creamos un segundo tutor que sí lo ve
        $rolTutor  = Role::where('nombre', 'TUTOR')->first();
        $userT2    = User::factory()->create(['role_id' => $rolTutor->id, 'activo' => true]);
        $tutorM2   = Tutor::create([
            'user_id' => $userT2->id, 'nombre' => 'Ana', 'apellido' => 'Test',
            'dni' => '33002002', 'activo' => true,
        ]);
        $tutorM2->alumnos()->attach($this->alumnoAjeno->id, [
            'es_responsable_principal' => true, 'vinculo' => 'madre',
        ]);

        $response = $this->actingAs($userT2)
            ->get("/portal-familias/alumno/{$this->alumnoAjeno->id}/asistencias");

        $response->assertStatus(200);
        $response->assertInertia(fn ($page) =>
            $page->where('inscripcion', null)
                 ->where('estadisticas', null)
        );
    }
}
