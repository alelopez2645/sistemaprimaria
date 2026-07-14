<?php

namespace Database\Seeders;

use App\Models\Alumno;
use App\Models\Role;
use App\Models\Tutor;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

/**
 * Crea 100 tutores, uno por cada alumno existente, como
 * responsable principal (madre/padre alternando).
 *
 * Cada tutor recibe:
 *   - User (rol TUTOR) → usado para login en /portal-familias/login
 *   - Registro en `tutores`
 *   - Vínculo en `alumnos_tutores` (es_responsable_principal = true)
 *
 * Contraseña para todos los tutores: "Familia2026!"
 *
 * NOTA: para simplificar y respetar el conteo solicitado (100 tutores
 * para 100 alumnos), la relación es 1 a 1. Si más adelante querés
 * simular hermanos (un mismo tutor con 2+ hijos), se puede ajustar
 * fácilmente reutilizando tutores existentes en lugar de crear nuevos.
 */
class TutorSeeder extends Seeder
{
    private const PASSWORD = 'Familia2026!';

    private const NOMBRES_M = ['Carlos', 'Jorge', 'Roberto', 'Sergio', 'Fernando', 'Diego', 'Pablo', 'Ricardo', 'Martín', 'Gustavo', 'Alejandro', 'Ezequiel', 'Marcelo', 'Nicolás', 'Adrián', 'Hernán', 'Leonardo', 'Maximiliano', 'Federico', 'Rodrigo', 'Walter', 'Raúl', 'Omar', 'Daniel', 'Esteban'];
    private const NOMBRES_F = ['María', 'Ana', 'Laura', 'Patricia', 'Claudia', 'Silvia', 'Mónica', 'Gabriela', 'Verónica', 'Andrea', 'Carolina', 'Florencia', 'Lucía', 'Valentina', 'Romina', 'Cecilia', 'Daniela', 'Paula', 'Soledad', 'Marisa', 'Norma', 'Liliana', 'Graciela', 'Marcela', 'Viviana'];

    private const OCUPACIONES = [
        'Comerciante', 'Empleado/a administrativo/a', 'Albañil', 'Enfermero/a',
        'Docente', 'Chofer', 'Ama de casa', 'Vendedor/a', 'Mecánico/a',
        'Cocinero/a', 'Empleado/a municipal', 'Carpintero/a', 'Contador/a',
        'Peluquero/a', 'Agricultor/a', 'Electricista', 'Programador/a',
        'Kinesiólogo/a', 'Policía', 'Empleado/a de comercio',
    ];

    public function run(): void
    {
        if (Tutor::where('dni', '25100100')->exists()) {
            $this->command->warn('⚠ TutorSeeder: ya parece haber corrido (DNI 25100100 existe). Se omite.');
            return;
        }

        $rolTutor = Role::where('nombre', 'TUTOR')->first();
        if (! $rolTutor) {
            $this->command->error('No existe el rol TUTOR. Ejecutá primero RoleSeeder.');
            return;
        }

        $alumnos = Alumno::orderBy('id')->get();
        if ($alumnos->isEmpty()) {
            $this->command->error('No hay alumnos. Ejecutá primero AlumnoSeeder.');
            return;
        }

        $creados = 0;

        foreach ($alumnos as $i => $alumno) {
            $numero  = $i + 1;
            $esMadre = $i % 2 === 0; // alterna madre / padre

            $nombre = $esMadre
                ? self::NOMBRES_F[$i % count(self::NOMBRES_F)]
                : self::NOMBRES_M[$i % count(self::NOMBRES_M)];

            // Apellido del tutor: tomamos el primer apellido del alumno
            // (familia coherente), separando "Apellido1 Apellido2"
            $apellidoAlumno = trim(explode(' ', $alumno->apellido)[0]);

            $dni      = (string) (25100000 + $numero);
            $email    = 'tutor' . str_pad((string) $numero, 3, '0', STR_PAD_LEFT) . '@familia.local';
            $vinculo  = $esMadre ? 'madre' : 'padre';

            $user = User::create([
                'name'     => "{$nombre} {$apellidoAlumno}",
                'email'    => $email,
                'password' => Hash::make(self::PASSWORD),
                'role_id'  => $rolTutor->id,
                'activo'   => true,
            ]);

            $tutor = Tutor::create([
                'user_id'        => $user->id,
                'nombre'         => $nombre,
                'apellido'       => $apellidoAlumno,
                'dni'            => $dni,
                'genero'         => $esMadre ? 'femenino' : 'masculino',
                'vinculo'        => $vinculo,
                'telefono'       => '388' . str_pad((string) (6000000 + $i * 17), 7, '0', STR_PAD_LEFT),
                'email_personal' => strtolower($nombre . '.' . $apellidoAlumno) . $numero . '@gmail.com',
                'domicilio'      => $alumno->domicilio,
                'ocupacion'      => self::OCUPACIONES[$i % count(self::OCUPACIONES)],
                'activo'         => true,
            ]);

            $tutor->alumnos()->attach($alumno->id, [
                'es_responsable_principal' => true,
                'vinculo'                  => $vinculo,
            ]);

            $creados++;
        }

        $this->command->info("✔ TutorSeeder: {$creados} tutores creados (1 por alumno, responsable principal).");
        $this->command->info('  Password para todos: ' . self::PASSWORD);
    }
}
