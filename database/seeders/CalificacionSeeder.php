<?php

namespace Database\Seeders;

use App\Models\Calificacion;
use App\Models\Alumno;
use App\Models\Seccion;
use App\Models\Materia;
use Illuminate\Database\Seeder;

class CalificacionSeeder extends Seeder
{
    public function run(): void
    {
        $alumnos = Alumno::where('activo', true)->limit(5)->get();
        $secciones = Seccion::limit(2)->get();
        $materias = Materia::all();

        if ($alumnos->isEmpty() || $secciones->isEmpty() || $materias->isEmpty()) {
            return;
        }

        foreach ($secciones as $seccion) {
            foreach ($alumnos as $alumno) {
                // Verificar si el alumno está inscrito en esta sección
                $inscripcion = $alumno->inscripciones()
                    ->where('seccion_id', $seccion->id)
                    ->where('estado', 'activa')
                    ->first();

                if ($inscripcion) {
                    // Crear calificaciones para 3 trimestres
                    foreach ([1, 2, 3] as $trimestre) {
                        foreach ($materias as $materia) {
                            Calificacion::create([
                                'alumno_id' => $alumno->id,
                                'materia_id' => $materia->id,
                                'seccion_id' => $seccion->id,
                                'trimestre' => $trimestre,
                                'calificacion' => rand(60, 100) / 10, // Calificación entre 6.0 y 10.0
                                'observaciones' => 'Calificación de demostración',
                                'registrada_por' => 1,
                                'fecha_registro' => now(),
                            ]);
                        }
                    }
                }
            }
        }
    }
}