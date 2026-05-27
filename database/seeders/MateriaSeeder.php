<?php

namespace Database\Seeders;

use App\Models\Materia;
use Illuminate\Database\Seeder;

class MateriaSeeder extends Seeder
{
    public function run(): void
    {
        $materias = [
            ['nombre' => 'Matemática', 'descripcion' => 'Aritmética, geometría y álgebra', 'horas_semanales' => 5, 'es_obligatoria' => true],
            ['nombre' => 'Lengua', 'descripcion' => 'Lectura, escritura y gramática', 'horas_semanales' => 5, 'es_obligatoria' => true],
            ['nombre' => 'Ciencias Naturales', 'descripcion' => 'Biología, física y química', 'horas_semanales' => 3, 'es_obligatoria' => true],
            ['nombre' => 'Ciencias Sociales', 'descripcion' => 'Historia, geografía y cívica', 'horas_semanales' => 3, 'es_obligatoria' => true],
            ['nombre' => 'Educación Física', 'descripcion' => 'Actividad física y deportes', 'horas_semanales' => 2, 'es_obligatoria' => true],
            ['nombre' => 'Educación Artística', 'descripcion' => 'Artes plásticas y música', 'horas_semanales' => 2, 'es_obligatoria' => true],
            ['nombre' => 'Inglés', 'descripcion' => 'Idioma inglés', 'horas_semanales' => 2, 'es_obligatoria' => true],
            ['nombre' => 'Informática', 'descripcion' => 'Tecnología e informática', 'horas_semanales' => 2, 'es_obligatoria' => false],
        ];

        foreach ($materias as $materia) {
            Materia::create($materia);
        }
    }
}