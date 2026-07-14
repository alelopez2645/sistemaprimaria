<?php
namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;

class JuegoSeeder extends Seeder
{
    public function run(): void
    {
        $juegos = [
            // PRIMER CICLO
            ['nombre' => 'Guerra de Cartas Mágicas',      'area' => 'matematica', 'tipo' => 'accion',    'grado_minimo' => 1, 'grado_maximo' => 1, 'componente_react' => 'GuerraDeCartasMagicas',     'descripcion' => 'Comparación de cantidades (>, <, =)'],
            ['nombre' => 'Carrera Numérica',               'area' => 'matematica', 'tipo' => 'accion',    'grado_minimo' => 1, 'grado_maximo' => 1, 'componente_react' => 'CarreraNumerica',            'descripcion' => 'Serie numérica hasta 100 contrarreloj'],
            ['nombre' => 'Pesca de Figuras',               'area' => 'matematica', 'tipo' => 'accion',    'grado_minimo' => 1, 'grado_maximo' => 1, 'componente_react' => 'PescaDeFiguras',            'descripcion' => 'Figuras geométricas básicas'],
            ['nombre' => 'La Máquina de Valor Posicional', 'area' => 'matematica', 'tipo' => 'puzzle',    'grado_minimo' => 2, 'grado_maximo' => 2, 'componente_react' => 'MaquinaValorPosicional',     'descripcion' => 'Decenas y unidades con arrastre'],
            ['nombre' => 'El Kiosco de Doña Rosa',         'area' => 'matematica', 'tipo' => 'estrategia','grado_minimo' => 2, 'grado_maximo' => 2, 'componente_react' => 'KioscoDonaRosa',            'descripcion' => 'Sumas/restas con dinero hasta $50'],
            ['nombre' => 'Escalada de Restas',             'area' => 'matematica', 'tipo' => 'accion',    'grado_minimo' => 2, 'grado_maximo' => 2, 'componente_react' => 'EscaladaDeRestas',          'descripcion' => 'Resta mental contando hacia atrás'],
            ['nombre' => 'El Tesoro de los Palitos',       'area' => 'matematica', 'tipo' => 'puzzle',    'grado_minimo' => 3, 'grado_maximo' => 3, 'componente_react' => 'TesoroDePalitos',           'descripcion' => 'Valor posicional UM, C, D, U'],
            ['nombre' => 'Tiro al Blanco con Potencias',   'area' => 'matematica', 'tipo' => 'accion',    'grado_minimo' => 3, 'grado_maximo' => 3, 'componente_react' => 'TiroAlBlanco',              'descripcion' => 'Multiplicación por 10, 100, 1000'],
            ['nombre' => 'La Fortaleza de las Tablas',     'area' => 'matematica', 'tipo' => 'accion',    'grado_minimo' => 3, 'grado_maximo' => 3, 'componente_react' => 'FortalezaDeTablas',         'descripcion' => 'Tablas de multiplicar con 3 vidas'],
            // SEGUNDO CICLO
            ['nombre' => 'El Gato Multiplicador',          'area' => 'matematica', 'tipo' => 'estrategia','grado_minimo' => 4, 'grado_maximo' => 4, 'componente_react' => 'GatoMultiplicador',         'descripcion' => 'Tablero 1vs1 de multiplicaciones'],
            ['nombre' => 'Fracciones en la Pizzería',      'area' => 'matematica', 'tipo' => 'accion',    'grado_minimo' => 4, 'grado_maximo' => 4, 'componente_react' => 'FraccionesEnLaPizzeria',    'descripcion' => 'Fracciones básicas con pizza'],
            ['nombre' => 'Duelo de Multiplicaciones',      'area' => 'matematica', 'tipo' => 'accion',    'grado_minimo' => 4, 'grado_maximo' => 4, 'componente_react' => 'DueloDeMultiplicaciones',   'descripcion' => '60 seg de cálculo mental'],
            ['nombre' => 'El Constructor de Áreas',        'area' => 'matematica', 'tipo' => 'puzzle',    'grado_minimo' => 5, 'grado_maximo' => 5, 'componente_react' => 'ConstructorDeAreas',        'descripcion' => 'Área de rectángulos en cuadrícula'],
            ['nombre' => 'Bodegón de Decimales',           'area' => 'matematica', 'tipo' => 'estrategia','grado_minimo' => 5, 'grado_maximo' => 5, 'componente_react' => 'BodegonDeDecimales',        'descripcion' => 'Suma/resta con decimales y dinero'],
            ['nombre' => 'Misión Espacial: Múltiplos',     'area' => 'matematica', 'tipo' => 'accion',    'grado_minimo' => 5, 'grado_maximo' => 5, 'componente_react' => 'MisionEspacialMultiplos',   'descripcion' => 'Múltiplos y divisores en nave espacial'],
            ['nombre' => 'Duelo de Proporciones',          'area' => 'matematica', 'tipo' => 'estrategia','grado_minimo' => 6, 'grado_maximo' => 6, 'componente_react' => 'DueloDeProporciones',       'descripcion' => 'Regla de tres y porcentajes 1vs1'],
            ['nombre' => 'Exploradores de Negativos',      'area' => 'matematica', 'tipo' => 'puzzle',    'grado_minimo' => 6, 'grado_maximo' => 6, 'componente_react' => 'ExploradoresDeNegativos',   'descripcion' => 'Números negativos en recta numérica'],
            ['nombre' => 'La Planta de Procesos',          'area' => 'matematica', 'tipo' => 'puzzle',    'grado_minimo' => 6, 'grado_maximo' => 6, 'componente_react' => 'PlantaDeProcesos',          'descripcion' => 'Jerarquía de operaciones'],
            ['nombre' => 'La Ofensiva de las Ofertas',     'area' => 'matematica', 'tipo' => 'estrategia','grado_minimo' => 7, 'grado_maximo' => 7, 'componente_react' => 'OfensivaDeOfertas',         'descripcion' => 'Fracciones, decimales y porcentajes'],
            ['nombre' => 'El Dado Injusto',                'area' => 'matematica', 'tipo' => 'estrategia','grado_minimo' => 7, 'grado_maximo' => 7, 'componente_react' => 'ElDadoInjusto',             'descripcion' => 'Probabilidad experimental'],
            ['nombre' => 'El Misterio de las Ecuaciones',  'area' => 'matematica', 'tipo' => 'puzzle',    'grado_minimo' => 7, 'grado_maximo' => 7, 'componente_react' => 'MisterioDeLasEcuaciones',   'descripcion' => 'Ecuaciones de primer grado detective'],
        ];

        foreach ($juegos as $juego) {
            DB::table('juegos')->insert(array_merge($juego, [
                'activo' => true,
                'created_at' => now(),
                'updated_at' => now(),
            ]));
        }
    }
}