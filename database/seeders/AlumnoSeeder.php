<?php

namespace Database\Seeders;

use App\Models\Alumno;
use App\Models\Inscripcion;
use App\Models\Role;
use App\Models\Seccion;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

/**
 * Crea 100 alumnos distribuidos entre las 28 secciones existentes
 * (round-robin), cada uno con:
 *   - User (rol ALUMNO)
 *   - Registro en `alumnos`
 *   - Inscripción activa en su sección
 *
 * La fecha de nacimiento se calcula según el grado de la sección
 * para que la edad sea coherente (1° grado ≈ 6 años, 7° grado ≈ 12 años).
 *
 * Contraseña para todos los alumnos: "Alumno2026!"
 */
class AlumnoSeeder extends Seeder
{
    private const PASSWORD = 'Alumno2026!';
    private const TOTAL    = 100;

    private const NOMBRES_M = ['Lucas', 'Mateo', 'Santiago', 'Benjamín', 'Joaquín', 'Tomás', 'Lautaro', 'Bautista', 'Thiago', 'Valentino', 'Agustín', 'Felipe', 'Ignacio', 'Gael', 'Dante', 'Bruno', 'Ciro', 'Franco', 'Emiliano', 'Julián'];
    private const NOMBRES_F = ['Sofía', 'Emma', 'Valentina', 'Mía', 'Martina', 'Olivia', 'Isabella', 'Lucía', 'Catalina', 'Victoria', 'Camila', 'Renata', 'Antonella', 'Pilar', 'Delfina', 'Abril', 'Zoe', 'Maite', 'Guadalupe', 'Julieta'];
    private const APELLIDOS = ['García', 'Martínez', 'Rodríguez', 'López', 'González', 'Fernández', 'Pérez', 'Sánchez', 'Romero', 'Díaz', 'Torres', 'Flores', 'Acosta', 'Benítez', 'Medina', 'Suárez', 'Vargas', 'Castillo', 'Rojas', 'Ibáñez', 'Quiroga', 'Paz', 'Salazar', 'Cardozo', 'Bravo', 'Aguilar', 'Cáceres', 'Maldonado', 'Funes', 'Cordero'];

    public function run(): void
    {
        if (Alumno::where('legajo', 'ALU000100')->exists()) {
            $this->command->warn('⚠ AlumnoSeeder: ya parece haber corrido (ALU000100 existe). Se omite.');
            return;
        }

        $rolAlumno = Role::where('nombre', 'ALUMNO')->first();
        if (! $rolAlumno) {
            $this->command->error('No existe el rol ALUMNO. Ejecutá primero RoleSeeder.');
            return;
        }

        $secciones = Seccion::orderBy('grado')->orderBy('division')->orderBy('turno')->get();
        if ($secciones->isEmpty()) {
            $this->command->error('No hay secciones. Ejecutá primero SeccionSeeder.');
            return;
        }

        $anioActual = now()->year;
        $creados    = 0;

        for ($i = 0; $i < self::TOTAL; $i++) {
            $seccion  = $secciones[$i % $secciones->count()];
            $esVaron  = $i % 2 === 0;

            $nombre   = $esVaron
                ? self::NOMBRES_M[$i % count(self::NOMBRES_M)]
                : self::NOMBRES_F[$i % count(self::NOMBRES_F)];
            $apellido = self::APELLIDOS[$i % count(self::APELLIDOS)]
                . ' ' . self::APELLIDOS[($i + 11) % count(self::APELLIDOS)];

            $numero   = $i + 1;
            $legajo   = 'ALU' . str_pad((string) $numero, 6, '0', STR_PAD_LEFT);
            $dni      = (string) (46000000 + $numero);
            $email    = 'alumno' . str_pad((string) $numero, 3, '0', STR_PAD_LEFT) . '@alumno.local';

            // Edad coherente con el grado: grado 1 ≈ 6 años, grado 7 ≈ 12 años
            $edad        = $seccion->grado + 5;
            $anioNac     = $anioActual - $edad;
            $fechaNac    = sprintf('%d-%02d-%02d', $anioNac, rand(1, 12), rand(1, 28));

            $user = User::create([
                'name'     => "{$nombre} {$apellido}",
                'email'    => $email,
                'password' => Hash::make(self::PASSWORD),
                'role_id'  => $rolAlumno->id,
                'activo'   => true,
            ]);

            $alumno = Alumno::create([
                'user_id'          => $user->id,
                'legajo'           => $legajo,
                'nombre'           => $nombre,
                'apellido'         => $apellido,
                'dni'              => $dni,
                'fecha_nacimiento' => $fechaNac,
                'genero'           => $esVaron ? 'masculino' : 'femenino',
                'domicilio'        => 'Pasaje ' . self::APELLIDOS[($i + 5) % count(self::APELLIDOS)] . ' ' . (200 + $i),
                'telefono'         => '388' . str_pad((string) (5000000 + $i * 13), 7, '0', STR_PAD_LEFT),
                'activo'           => true,
            ]);

            Inscripcion::create([
                'alumno_id'         => $alumno->id,
                'seccion_id'        => $seccion->id,
                'fecha_inscripcion' => now()->subMonths(rand(2, 5))->format('Y-m-d'),
                'estado'            => 'activa',
            ]);

            $creados++;
        }

        $this->command->info("✔ AlumnoSeeder: {$creados} alumnos creados y distribuidos en " . $secciones->count() . ' secciones.');
        $this->command->info('  Password para todos: ' . self::PASSWORD);
    }
}
