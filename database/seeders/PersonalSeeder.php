<?php

namespace Database\Seeders;

use App\Models\Personal;
use App\Models\Role;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

/**
 * Crea el plantel completo de personal de la institución:
 *   - 3  Directores   (rol DIRECTOR,   tipo no_docente, cargo "Director/a")
 *   - 10 Secretarios  (rol SECRETARIO, tipo no_docente, cargo "Secretario/a")
 *   - 20 Docentes     (rol DOCENTE,    tipo docente,    título "Profesor/a...")
 *
 * Cada uno recibe un User (login al sistema principal) + un registro Personal.
 *
 * Contraseña para TODO el personal creado por este seeder: "Escuela2026!"
 * (el usuario director@escuela.edu.ar creado por AdminUserSeeder no se toca)
 */
class PersonalSeeder extends Seeder
{
    private const PASSWORD = 'Escuela2026!';

    // Nombres y apellidos para combinar y generar el plantel
    private const NOMBRES_M = ['Carlos', 'Jorge', 'Roberto', 'Sergio', 'Fernando', 'Diego', 'Pablo', 'Ricardo', 'Martín', 'Gustavo', 'Alejandro', 'Ezequiel', 'Marcelo', 'Nicolás', 'Adrián', 'Hernán', 'Leonardo', 'Maximiliano', 'Federico', 'Rodrigo'];
    private const NOMBRES_F = ['María', 'Ana', 'Laura', 'Patricia', 'Claudia', 'Silvia', 'Mónica', 'Gabriela', 'Verónica', 'Andrea', 'Carolina', 'Florencia', 'Lucía', 'Valentina', 'Romina', 'Cecilia', 'Daniela', 'Paula', 'Soledad', 'Marisa'];
    private const APELLIDOS = ['González', 'Rodríguez', 'Gómez', 'Fernández', 'López', 'Díaz', 'Martínez', 'Pérez', 'García', 'Sánchez', 'Romero', 'Sosa', 'Torres', 'Álvarez', 'Ruiz', 'Ramírez', 'Flores', 'Acosta', 'Benítez', 'Medina', 'Herrera', 'Aguirre', 'Rojas', 'Vega', 'Castro', 'Ortiz', 'Núñez', 'Cabrera', 'Luna', 'Molina'];

    public function run(): void
    {
        // Guard: si ya existe el último docente, asumimos que el seeder ya corrió.
        if (Personal::where('legajo', 'DOC0020')->exists()) {
            $this->command->warn('⚠ PersonalSeeder: ya parece haber corrido (DOC0020 existe). Se omite.');
            return;
        }

        $rolDirector   = Role::where('nombre', 'DIRECTOR')->first();
        $rolSecretario = Role::where('nombre', 'SECRETARIO')->first();
        $rolDocente    = Role::where('nombre', 'DOCENTE')->first();

        if (! $rolDirector || ! $rolSecretario || ! $rolDocente) {
            $this->command->error('Faltan roles. Ejecutá primero RoleSeeder.');
            return;
        }

        $contador = 0;

        // ── 3 Directores ──────────────────────────────────────────────────────
        for ($i = 1; $i <= 3; $i++) {
            $this->crearPersonal(
                indiceGlobal: $contador++,
                rolId: $rolDirector->id,
                prefijoLegajo: 'DIR',
                numero: $i,
                dniBase: 20100000,
                tipo: 'no_docente',
                cargoOTitulo: 'Director/a',
                campoCargo: true,
                prefijoEmail: 'director',
                funcion: 'administrativo'
            );
        }

        // ── 10 Secretarios ────────────────────────────────────────────────────
        for ($i = 1; $i <= 10; $i++) {
            $this->crearPersonal(
                indiceGlobal: $contador++,
                rolId: $rolSecretario->id,
                prefijoLegajo: 'SEC',
                numero: $i,
                dniBase: 21100000,
                tipo: 'no_docente',
                cargoOTitulo: 'Secretario/a',
                campoCargo: true,
                prefijoEmail: 'secretario',
                funcion: 'administrativo'
            );
        }

        // ── 20 Docentes ───────────────────────────────────────────────────────
        $titulos = [
            'Profesor/a de Educación Primaria',
            'Maestro/a Normal Nacional',
            'Profesor/a en Ciencias de la Educación',
            'Licenciado/a en Educación Primaria',
        ];

        for ($i = 1; $i <= 20; $i++) {
            $this->crearPersonal(
                indiceGlobal: $contador++,
                rolId: $rolDocente->id,
                prefijoLegajo: 'DOC',
                numero: $i,
                dniBase: 22100000,
                tipo: 'docente',
                cargoOTitulo: $titulos[$i % count($titulos)],
                campoCargo: false,
                prefijoEmail: 'docente',
                funcion: null
            );
        }

        $this->command->info('✔ PersonalSeeder: 3 directores + 10 secretarios + 20 docentes creados.');
        $this->command->info('  Password para todos: ' . self::PASSWORD);
    }

    private function crearPersonal(
        int $indiceGlobal,
        int $rolId,
        string $prefijoLegajo,
        int $numero,
        int $dniBase,
        string $tipo,
        string $cargoOTitulo,
        bool $campoCargo,
        string $prefijoEmail,
        ?string $funcion = null,
    ): void {
        $esHombre  = $indiceGlobal % 2 === 0;
        $nombre    = $esHombre
            ? self::NOMBRES_M[$indiceGlobal % count(self::NOMBRES_M)]
            : self::NOMBRES_F[$indiceGlobal % count(self::NOMBRES_F)];
        $apellido  = self::APELLIDOS[$indiceGlobal % count(self::APELLIDOS)];

        $legajo = $prefijoLegajo . str_pad((string) $numero, 4, '0', STR_PAD_LEFT);
        $dni    = (string) ($dniBase + $numero);
        $email  = "{$prefijoEmail}{$numero}@escuela.edu.ar";

        $user = User::create([
            'name'     => "{$nombre} {$apellido}",
            'email'    => $email,
            'password' => Hash::make(self::PASSWORD),
            'role_id'  => $rolId,
            'activo'   => true,
        ]);

        $condicionesDocente   = ['titular', 'reemplazante', 'provisional'];
        $condicionesNoDocente = ['titular', 'contratado', 'otros'];
        $condicionLaboral = $tipo === 'docente'
            ? $condicionesDocente[$indiceGlobal % count($condicionesDocente)]
            : $condicionesNoDocente[$indiceGlobal % count($condicionesNoDocente)];

        $datos = [
            'user_id'           => $user->id,
            'legajo'            => $legajo,
            'nombre'            => $nombre,
            'apellido'          => $apellido,
            'dni'               => $dni,
            'tipo'              => $tipo,
            'funcion'           => $funcion,
            'condicion_laboral' => $condicionLaboral,
            'fecha_ingreso'     => now()->subYears(rand(1, 15))->subDays(rand(0, 365))->format('Y-m-d'),
            'fecha_baja'        => null,
            'situacion_revista' => 'activo',
            'domicilio'         => 'Calle ' . self::APELLIDOS[($indiceGlobal + 3) % count(self::APELLIDOS)] . ' ' . (100 + $indiceGlobal * 7),
            'telefono'          => '388' . str_pad((string) (4000000 + $indiceGlobal * 37), 7, '0', STR_PAD_LEFT),
            'email_personal'    => strtolower($nombre . '.' . $apellido) . $numero . '@gmail.com',
            'observaciones'     => null,
        ];

        if ($campoCargo) {
            $datos['cargo']  = $cargoOTitulo;
            $datos['titulo'] = null;
        } else {
            $datos['cargo']  = null;
            $datos['titulo'] = $cargoOTitulo;
            $datos['cupof']  = 'CUPOF-' . str_pad((string) (5000 + $indiceGlobal), 5, '0', STR_PAD_LEFT);
        }

        Personal::create($datos);
    }
}
