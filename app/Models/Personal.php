<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Personal extends Model
{
    use HasFactory;

    protected $table = 'personal';

    protected $fillable = [
        'user_id', 'legajo', 'nombre', 'apellido', 'dni',
        'tipo', 'cargo', 'titulo', 'cupof', 'funcion', 'fecha_ingreso', 'fecha_baja',
        'situacion_revista', 'condicion_laboral', 'motivo_baja', 'domicilio', 'telefono',
        'email_personal', 'datos_medicos', 'observaciones',
    ];

    protected $casts = [
        'fecha_ingreso' => 'date',
        'fecha_baja'    => 'date',
    ];

    /**
     * `esta_activo` y `licencia_vigente` viajan siempre en el JSON que recibe
     * el frontend (Index/Show), para que la vista nunca tenga que reinventar
     * la lógica de "¿la fecha de baja ya pasó?" o "¿la licencia ya terminó?"
     * por su cuenta.
     */
    protected $appends = ['esta_activo', 'licencia_vigente'];

    protected static function booted(): void
    {
        // Si se guarda una fecha de baja que ya pasó y el registro seguía
        // marcado como "activo", lo corregimos automáticamente a "jubilado"
        // para que los datos no queden inconsistentes.
        static::saving(function (Personal $personal) {
            if (
                $personal->situacion_revista === 'activo'
                && $personal->fecha_baja
                && $personal->fecha_baja->lt(now()->startOfDay())
            ) {
                $personal->situacion_revista = 'jubilado';
            }
        });
    }

    /**
     * La licencia aprobada que cubre HOY (fecha_inicio <= hoy <= fecha_fin),
     * si es que hay una. Si la última licencia aprobada ya terminó, esto
     * devuelve null: la persona vuelve a considerarse activa normalmente.
     */
    private bool $licenciaVigenteCalculada = false;
    private ?LicenciaPersonal $licenciaVigenteCache = null;

    public function getLicenciaVigenteAttribute(): ?LicenciaPersonal
    {
        if ($this->licenciaVigenteCalculada) {
            return $this->licenciaVigenteCache;
        }

        $hoy = now()->startOfDay();

        $licencias = $this->relationLoaded('licencias')
            ? $this->licencias
            : $this->licencias()->where('estado', 'aprobada')->get();

        $this->licenciaVigenteCache = $licencias
            ->where('estado', 'aprobada')
            ->first(fn (LicenciaPersonal $l) => $l->fecha_inicio->lte($hoy) && $l->fecha_fin->gte($hoy));
        $this->licenciaVigenteCalculada = true;

        return $this->licenciaVigenteCache;
    }

    /**
     * Estado "real" considerando la fecha de baja y las licencias, más allá
     * de lo que diga el campo `situacion_revista` (por si quedó desactualizado):
     *  - Si la fecha de baja ya pasó, no está activa.
     *  - Si figura "en licencia" pero esa licencia ya terminó (venció la
     *    fecha "hasta"), vuelve a considerarse activa normal.
     */
    public function getEstaActivoAttribute(): bool
    {
        if ($this->fecha_baja && $this->fecha_baja->lt(now()->startOfDay())) {
            return false;
        }

        if ($this->situacion_revista === 'licencia') {
            return $this->licencia_vigente === null;
        }

        return $this->situacion_revista === 'activo';
    }

    public function usuario(): BelongsTo
    {
        return $this->belongsTo(User::class, 'user_id');
    }

    /**
     * Secciones (grados) de las que este agente es docente titular.
     * Usado para mostrar el "grado asignado" en el listado de Personal.
     */
    public function seccionesTitular(): HasMany
    {
        return $this->hasMany(Seccion::class, 'docente_titular_id');
    }

    public function documentos(): HasMany
    {
        return $this->hasMany(PersonalDocumento::class)->latest();
    }

    public function asistencias(): HasMany
    {
        return $this->hasMany(AsistenciaPersonal::class, 'personal_id');
    }

    public function licencias(): HasMany
    {
        return $this->hasMany(LicenciaPersonal::class, 'personal_id');
    }
}