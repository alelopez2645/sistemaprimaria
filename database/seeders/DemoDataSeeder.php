<?php

namespace Database\Seeders;

use App\Models\CicloLectivo;
use App\Models\Materia;
use Illuminate\Database\Seeder;

/**
 * ════════════════════════════════════════════════════════════════════════════
 *  SEEDER MAESTRO — Base de datos de demostración completa
 * ════════════════════════════════════════════════════════════════════════════
 *
 * Genera un entorno de prueba realista con:
 *
 *   Personal:
 *     -  3 Directores       (DIR0001-0003)
 *     - 10 Secretarios       (SEC0001-0010)
 *     - 20 Docentes          (DOC0001-0020)
 *
 *   Estructura académica:
 *     - 1 Ciclo lectivo activo (año actual)
 *     - 8 Materias (si no existían)
 *     - 28 Secciones (7 grados x 2 divisiones x 2 turnos)
 *     - Asignación materia↔sección↔docente
 *
 *   Alumnos y familias:
 *     - 100 Alumnos, inscriptos y distribuidos en las 28 secciones
 *     - 100 Tutores (1 por alumno, responsable principal)
 *
 *   Datos históricos:
 *     - Calificaciones (bim1 y bim2) para todos los alumnos
 *     - Asistencia de los últimos 15 días hábiles (alumnos y personal)
 *
 * ────────────────────────────────────────────────────────────────────────────
 *  USO:
 *
 *     php artisan db:seed --class=DemoDataSeeder
 *
 *  PRE-REQUISITOS (deben existir antes de correr esto):
 *     - RoleSeeder        (roles DIRECTOR, SECRETARIO, DOCENTE, TUTOR, ALUMNO)
 *     - AdminUserSeeder   (usuario director@escuela.edu.ar)
 *
 *  Si corriste `php artisan db:seed` (DatabaseSeeder por defecto) al menos
 *  una vez, esos dos ya están cubiertos.
 *
 * ────────────────────────────────────────────────────────────────────────────
 *  CREDENCIALES GENERADAS (todas las contraseñas son fijas y conocidas,
 *  pensadas SOLO para entornos de desarrollo/demo — nunca producción):
 *
 *    Directores   : director1@escuela.edu.ar  .. director3@escuela.edu.ar  → Escuela2026!
 *    Secretarios  : secretario1@escuela.edu.ar .. secretario10@escuela.edu.ar → Escuela2026!
 *    Docentes     : docente1@escuela.edu.ar   .. docente20@escuela.edu.ar  → Escuela2026!
 *    Alumnos      : alumno001@alumno.local    .. alumno100@alumno.local    → Alumno2026!
 *    Tutores      : tutor001@familia.local    .. tutor100@familia.local    → Familia2026!
 *                   (login de tutores en /portal-familias/login)
 *
 * ════════════════════════════════════════════════════════════════════════════
 */
class DemoDataSeeder extends Seeder
{
    public function run(): void
    {
        $this->command->info('');
        $this->command->info('════════════════════════════════════════════════');
        $this->command->info('  Generando base de datos de demostración...');
        $this->command->info('════════════════════════════════════════════════');
        $this->command->info('');

        // ── 1. Estructura base (idempotente — no duplica si ya existe) ─────────
        $this->ensureCicloLectivo();
        $this->ensureMaterias();

        // ── 2. Personal: directores, secretarios, docentes ─────────────────────
        $this->call(PersonalSeeder::class);

        // ── 3. Secciones (requiere docentes) ────────────────────────────────────
        $this->call(SeccionSeeder::class);

        // ── 4. Alumnos + inscripciones (requiere secciones) ─────────────────────
        $this->call(AlumnoSeeder::class);

        // ── 5. Tutores (requiere alumnos) ───────────────────────────────────────
        $this->call(TutorSeeder::class);

        // ── 6. Asignación materia↔sección↔docente (requiere secciones+materias) ─
        $this->call(SeccionMateriaSeeder::class);

        // ── 7. Calificaciones (requiere inscripciones + seccion_materia) ────────
        $this->call(CalificacionSeeder::class);

        // ── 8. Asistencia histórica (alumnos + personal) ────────────────────────
        $this->call(AsistenciaSeeder::class);

        $this->command->info('');
        $this->command->info('════════════════════════════════════════════════');
        $this->command->info('  ✔ Base de datos de demostración generada.');
        $this->command->info('════════════════════════════════════════════════');
        $this->command->info('');
        $this->command->info('  Resumen de credenciales (todas en español, dev-only):');
        $this->command->info('    Director  : director1@escuela.edu.ar   / Escuela2026!');
        $this->command->info('    Secretario: secretario1@escuela.edu.ar / Escuela2026!');
        $this->command->info('    Docente   : docente1@escuela.edu.ar    / Escuela2026!');
        $this->command->info('    Alumno    : alumno001@alumno.local     / Alumno2026!');
        $this->command->info('    Tutor     : tutor001@familia.local     / Familia2026! (portal)');
        $this->command->info('');
    }

    /** Crea el ciclo lectivo del año actual si no existe (idéntico a CicloLectivoSeeder). */
    private function ensureCicloLectivo(): void
    {
        $anioActual = now()->year;

        $ciclo = CicloLectivo::firstOrCreate(
            ['anio' => $anioActual],
            [
                'fecha_inicio'  => "{$anioActual}-03-01",
                'fecha_fin'     => "{$anioActual}-12-20",
                'estado'        => 'activo',
                'observaciones' => "Ciclo lectivo {$anioActual} — creado por DemoDataSeeder.",
            ]
        );

        // Si ya existía pero como "planeado"/"cerrado", lo activamos para
        // que SeccionSeeder tenga un ciclo "activo" sobre el cual trabajar.
        if ($ciclo->estado !== 'activo') {
            $ciclo->update(['estado' => 'activo']);
        }

        $this->command->info("✔ Ciclo lectivo {$anioActual} listo (activo).");
    }

    /** Crea las 8 materias institucionales si la tabla está vacía. */
    private function ensureMaterias(): void
    {
        if (Materia::count() > 0) {
            $this->command->warn('⚠ Ya existen materias, no se vuelven a crear.');
            return;
        }

        $materias = [
            ['nombre' => 'Matemática',          'descripcion' => 'Aritmética, geometría y álgebra',  'horas_semanales' => 5, 'es_obligatoria' => true],
            ['nombre' => 'Lengua',               'descripcion' => 'Lectura, escritura y gramática',   'horas_semanales' => 5, 'es_obligatoria' => true],
            ['nombre' => 'Ciencias Naturales',   'descripcion' => 'Biología, física y química',       'horas_semanales' => 3, 'es_obligatoria' => true],
            ['nombre' => 'Ciencias Sociales',    'descripcion' => 'Historia, geografía y cívica',     'horas_semanales' => 3, 'es_obligatoria' => true],
            ['nombre' => 'Educación Física',     'descripcion' => 'Actividad física y deportes',      'horas_semanales' => 2, 'es_obligatoria' => true],
            ['nombre' => 'Educación Artística',  'descripcion' => 'Artes plásticas y música',         'horas_semanales' => 2, 'es_obligatoria' => true],
            ['nombre' => 'Inglés',               'descripcion' => 'Idioma inglés',                    'horas_semanales' => 2, 'es_obligatoria' => true],
            ['nombre' => 'Informática',          'descripcion' => 'Tecnología e informática',         'horas_semanales' => 2, 'es_obligatoria' => false],
        ];

        foreach ($materias as $materia) {
            Materia::create($materia);
        }

        $this->command->info('✔ 8 materias institucionales creadas.');
    }
}
