<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;

class LogroSeeder extends Seeder
{
    public function run(): void
    {
        // Buscar IDs de juegos específicos por nombre de componente
        $juegoId = fn(string $comp) => DB::table('juegos')
            ->where('componente_react', $comp)
            ->value('id');

        $logros = [
            // ── Logros de iniciación ──────────────────────────────────────────
            [
                'nombre'      => '¡Primera partida!',
                'descripcion' => 'Jugaste tu primer juego educativo.',
                'icono_url'   => null,
                'criterio'    => json_encode(['tipo' => 'primera_partida']),
            ],
            [
                'nombre'      => 'Jugador activo',
                'descripcion' => 'Completaste 10 partidas en total.',
                'icono_url'   => null,
                'criterio'    => json_encode(['tipo' => 'partidas_totales', 'total' => 10]),
            ],
            [
                'nombre'      => 'Maratonista',
                'descripcion' => 'Completaste 50 partidas en total.',
                'icono_url'   => null,
                'criterio'    => json_encode(['tipo' => 'partidas_totales', 'total' => 50]),
            ],

            // ── Logros de puntaje general ─────────────────────────────────────
            [
                'nombre'      => 'Buen comienzo',
                'descripcion' => 'Alcanzaste 50 puntos en cualquier juego.',
                'icono_url'   => null,
                'criterio'    => json_encode(['tipo' => 'puntaje_minimo', 'puntaje_minimo' => 50]),
            ],
            [
                'nombre'      => 'Puntuador',
                'descripcion' => 'Alcanzaste 100 puntos en cualquier juego.',
                'icono_url'   => null,
                'criterio'    => json_encode(['tipo' => 'puntaje_minimo', 'puntaje_minimo' => 100]),
            ],
            [
                'nombre'      => 'Campeón',
                'descripcion' => 'Superaste los 200 puntos en cualquier juego.',
                'icono_url'   => null,
                'criterio'    => json_encode(['tipo' => 'puntaje_minimo', 'puntaje_minimo' => 200]),
            ],

            // ── Logros de juego específico ────────────────────────────────────
            [
                'nombre'      => 'Maestro de Tablas',
                'descripcion' => 'Conseguiste 100 puntos en La Fortaleza de las Tablas.',
                'icono_url'   => null,
                'criterio'    => json_encode([
                    'tipo'           => 'juego_puntaje',
                    'juego_id'       => $juegoId('FortalezaDeTablas'),
                    'puntaje_minimo' => 100,
                ]),
            ],
            [
                'nombre'      => 'Detective Matemático',
                'descripcion' => 'Resolviste ecuaciones con 150 puntos en El Misterio de las Ecuaciones.',
                'icono_url'   => null,
                'criterio'    => json_encode([
                    'tipo'           => 'juego_puntaje',
                    'juego_id'       => $juegoId('MisterioDeLasEcuaciones'),
                    'puntaje_minimo' => 150,
                ]),
            ],
            [
                'nombre'      => 'Capitán de Fracciones',
                'descripcion' => 'Dominaste las fracciones con 100 puntos en Fracciones en la Pizzería.',
                'icono_url'   => null,
                'criterio'    => json_encode([
                    'tipo'           => 'juego_puntaje',
                    'juego_id'       => $juegoId('FraccionesEnLaPizzeria'),
                    'puntaje_minimo' => 100,
                ]),
            ],
            [
                'nombre'      => 'Explorador Espacial',
                'descripcion' => 'Completaste Misión Espacial: Múltiplos.',
                'icono_url'   => null,
                'criterio'    => json_encode([
                    'tipo'           => 'juego_puntaje',
                    'juego_id'       => $juegoId('MisionEspacialMultiplos'),
                    'puntaje_minimo' => 1,
                ]),
            ],
        ];

        foreach ($logros as $logro) {
            // Solo insertar si no existe ya (para poder re-correr el seeder)
            $existe = DB::table('logros')->where('nombre', $logro['nombre'])->exists();
            if (! $existe) {
                DB::table('logros')->insert(array_merge($logro, [
                    'created_at' => now(),
                    'updated_at' => now(),
                ]));
            }
        }
    }
}
