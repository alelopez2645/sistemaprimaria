<?php

namespace Database\Seeders;

use App\Models\Inscripcion;
use App\Models\Personal;
use App\Models\Role;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;

/**
 * Genera asistencia de los últimos 15 días hábiles (lunes a viernes)
 * para:
 *   - Todos los alumnos con inscripción activa  → asistencia_alumnos
 *   - Todo el personal                          → asistencia_personal
 *
 * Distribución de estados (alumnos):
 *   88% presente · 5% tardanza · 4% ausente_justificado · 3% ausente_injustificado
 *
 * Distribución de estados (personal):
 *   92% presente · 3% franco · 3% licencia_con_goce · 2% articulo_medico
 *
 * Esto deja datos suficientes para probar dashboards, alertas de
 * inasistencia y reportes de ausentismo.
 */
class AsistenciaSeeder extends Seeder
{
    private const DIAS_HABILES = 15;

    public function run(): void
    {
        if (DB::table('asistencia_alumnos')->count() > 0) {
            $this->command->warn('⚠ AsistenciaSeeder: asistencia_alumnos ya tiene datos. Se omite.');
            return;
        }

        $dias = $this->ultimosDiasHabiles(self::DIAS_HABILES);

        // Usuario "registrador" por defecto: el primer DIRECTOR
        $rolDirector   = Role::where('nombre', 'DIRECTOR')->first();
        $usuarioAdmin  = $rolDirector
            ? User::where('role_id', $rolDirector->id)->orderBy('id')->first()
            : User::orderBy('id')->first();
        $adminUserId   = $usuarioAdmin?->id;

        $this->seedAsistenciaAlumnos($dias, $adminUserId);
        $this->seedAsistenciaPersonal($dias, $adminUserId);
    }

    // ── Asistencia de alumnos ───────────────────────────────────────────────────

    private function seedAsistenciaAlumnos(array $dias, ?int $adminUserId): void
    {
        $inscripciones = Inscripcion::where('estado', 'activa')
            ->with('seccion.docenteTitular.usuario')
            ->get();

        if ($inscripciones->isEmpty()) {
            $this->command->error('No hay inscripciones activas. Se omite asistencia de alumnos.');
            return;
        }

        $filas = [];
        $total = 0;
        $ahora = now();

        foreach ($inscripciones as $insc) {
            $registradoPor = $insc->seccion?->docenteTitular?->usuario?->id ?? $adminUserId;

            foreach ($dias as $fecha) {
                $estado = $this->estadoAleatorioAlumno();

                $filas[] = [
                    'alumno_id'      => $insc->alumno_id,
                    'seccion_id'     => $insc->seccion_id,
                    'fecha'          => $fecha,
                    'estado'         => $estado,
                    'observaciones'  => $estado === 'ausente_justificado' ? 'Certificado presentado' : null,
                    'registrada_por' => $registradoPor,
                    'created_at'     => $ahora,
                    'updated_at'     => $ahora,
                ];
                $total++;

                if (count($filas) >= 500) {
                    DB::table('asistencia_alumnos')->insert($filas);
                    $filas = [];
                }
            }
        }

        if (! empty($filas)) {
            DB::table('asistencia_alumnos')->insert($filas);
        }

        $this->command->info("✔ AsistenciaSeeder: {$total} registros de asistencia de alumnos ("
            . count($dias) . ' días x ' . $inscripciones->count() . ' alumnos).');
    }

    private function estadoAleatorioAlumno(): string
    {
        $r = rand(1, 100);
        if ($r <= 88) return 'presente';
        if ($r <= 93) return 'tardanza';
        if ($r <= 97) return 'ausente_justificado';
        return 'ausente_injustificado';
    }

    // ── Asistencia de personal ──────────────────────────────────────────────────

    private function seedAsistenciaPersonal(array $dias, ?int $adminUserId): void
    {
        if (DB::table('asistencia_personal')->count() > 0) {
            $this->command->warn('⚠ AsistenciaSeeder: asistencia_personal ya tiene datos. Se omite esta parte.');
            return;
        }

        $personal = Personal::where('situacion_revista', 'activo')->get();
        if ($personal->isEmpty()) {
            $this->command->error('No hay personal. Se omite asistencia de personal.');
            return;
        }

        $filas = [];
        $total = 0;
        $ahora = now();

        foreach ($personal as $p) {
            foreach ($dias as $fecha) {
                $estado = $this->estadoAleatorioPersonal();

                $filas[] = [
                    'personal_id'    => $p->id,
                    'fecha'          => $fecha,
                    'estado'         => $estado,
                    'observacion'    => $estado === 'articulo_medico' ? 'Certificado médico presentado' : null,
                    'registrada_por' => $adminUserId,
                    'created_at'     => $ahora,
                    'updated_at'     => $ahora,
                ];
                $total++;

                if (count($filas) >= 500) {
                    DB::table('asistencia_personal')->insert($filas);
                    $filas = [];
                }
            }
        }

        if (! empty($filas)) {
            DB::table('asistencia_personal')->insert($filas);
        }

        $this->command->info("✔ AsistenciaSeeder: {$total} registros de asistencia de personal ("
            . count($dias) . ' días x ' . $personal->count() . ' personas).');
    }

    private function estadoAleatorioPersonal(): string
    {
        $r = rand(1, 100);
        if ($r <= 92) return 'presente';
        if ($r <= 95) return 'franco';
        if ($r <= 98) return 'licencia_con_goce';
        return 'articulo_medico';
    }

    // ── Helper: últimos N días hábiles (lunes a viernes) ────────────────────────

    /** @return string[] Fechas en formato Y-m-d, de la más antigua a la más reciente */
    private function ultimosDiasHabiles(int $cantidad): array
    {
        $dias  = [];
        $fecha = now();

        while (count($dias) < $cantidad) {
            $fecha = $fecha->copy()->subDay();
            // isoWeekday: 6 = sábado, 7 = domingo
            if ($fecha->isoWeekday() < 6) {
                $dias[] = $fecha->format('Y-m-d');
            }
        }

        return array_reverse($dias);
    }
}
