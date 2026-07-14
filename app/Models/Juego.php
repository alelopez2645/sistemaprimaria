<?php
namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Juego extends Model
{
    protected $fillable = [
        'nombre', 'area', 'tipo', 'grado_minimo', 'grado_maximo',
        'descripcion', 'icono_url', 'componente_react', 'activo',
    ];

    protected $casts = ['activo' => 'boolean'];

    public function secciones(): BelongsToMany
    {
        return $this->belongsToMany(Seccion::class, 'juegos_habilitados_seccion')
            ->withPivot('habilitado_por', 'habilitado_en');
    }

    public function progresos(): HasMany
    {
        return $this->hasMany(ProgresoJuego::class, 'juego_id');
    }

    /**
     * NOTA: los logros no tienen una FK directa a juegos; el vínculo
     * (si existe) vive dentro del JSON `criterio` (ej: {"juego_id": 3, ...}).
     * Por eso no hay una relación Eloquent directa acá — se resuelve
     * en ProgresoJuegoController::verificarLogros().
     */
}