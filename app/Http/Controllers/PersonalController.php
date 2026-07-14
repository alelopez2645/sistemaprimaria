<?php

namespace App\Http\Controllers;

use App\Exports\PersonalExport;
use App\Http\Requests\StorePersonalRequest;
use App\Http\Requests\UpdatePersonalRequest;
use App\Mail\BienvenidaMail;
use App\Models\Auditoria;
use App\Models\Personal;
use App\Models\PersonalDocumento;
use App\Models\Role;
use App\Models\User;
use App\Services\EncriptacionService;
use Barryvdh\DomPDF\Facade\Pdf;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Maatwebsite\Excel\Facades\Excel;

class PersonalController extends Controller
{
    public function __construct(
        private readonly EncriptacionService $encriptacionService
    ) {}

    /**
     * Columnas por las que se permite ordenar el listado (whitelist para
     * evitar SQL injection vía el parámetro `sort` de la URL).
     */
    private const COLUMNAS_ORDENABLES = [
        'legajo', 'nombre', 'apellido', 'dni', 'tipo', 'cupof', 'cargo',
        'funcion', 'condicion_laboral', 'situacion_revista',
        'fecha_ingreso', 'fecha_baja',
    ];

    public function index(Request $request)
    {
        $this->authorize('viewAny', Personal::class);

        $tipo      = $request->get('tipo', 'todos');
        $q         = trim((string) $request->get('q', ''));
        $sort      = $request->get('sort', 'apellido');
        $direction = $request->get('direction', 'asc') === 'desc' ? 'desc' : 'asc';
        $perPageParam = (string) $request->get('per_page', '15');

        if (! in_array($sort, self::COLUMNAS_ORDENABLES, true)) {
            $sort = 'apellido';
        }

        // "todos" se resuelve como un límite alto para reutilizar el mismo
        // objeto paginador (mantiene la forma de `personal.data/total/to`)
        // en vez de tener que armar una respuesta distinta en el frontend.
        $perPage = $perPageParam === 'todos'
            ? 100000
            : max(1, min(500, (int) $perPageParam ?: 15));

        $personal = Personal::with([
                'usuario.role',
                'seccionesTitular' => fn ($sq) => $sq->whereHas(
                    'cicloLectivo',
                    fn ($c) => $c->where('estado', 'activo')
                ),
            ])
            ->when(in_array($tipo, ['docente', 'no_docente']), fn ($query) => $query->where('tipo', $tipo))
            ->when($q !== '', function ($query) use ($q) {
                $query->where(function ($sub) use ($q) {
                    $sub->where('nombre', 'like', "%{$q}%")
                        ->orWhere('apellido', 'like', "%{$q}%")
                        ->orWhere('dni', 'like', "%{$q}%")
                        ->orWhere('legajo', 'like', "%{$q}%")
                        ->orWhereRaw("CONCAT(apellido, ' ', nombre) LIKE ?", ["%{$q}%"])
                        ->orWhereRaw("CONCAT(nombre, ' ', apellido) LIKE ?", ["%{$q}%"]);
                });
            })
            ->when($sort === 'cargo', fn ($query) => $query->orderByRaw('COALESCE(titulo, cargo) ' . $direction))
            ->when($sort !== 'cargo', fn ($query) => $query->orderBy($sort, $direction))
            ->paginate($perPage)
            ->withQueryString();

        return Inertia::render('Personal/Index', [
            'personal'   => $personal,
            'filtroTipo' => $tipo,
            'filtroQ'    => $q,
            'sort'       => $sort,
            'direction'  => $direction,
            'perPage'    => $perPageParam,
        ]);
    }

    /**
     * Sugerencias para el buscador predictivo (typeahead) del listado de Personal.
     * Devuelve JSON, no una vista Inertia.
     */
    public function buscarSugerencias(Request $request)
    {
        $this->authorize('viewAny', Personal::class);

        $q = trim((string) $request->get('q', ''));

        if (mb_strlen($q) < 2) {
            return response()->json([]);
        }

        $sugerencias = Personal::query()
            ->where(function ($sub) use ($q) {
                $sub->where('nombre', 'like', "%{$q}%")
                    ->orWhere('apellido', 'like', "%{$q}%")
                    ->orWhere('dni', 'like', "%{$q}%")
                    ->orWhere('legajo', 'like', "%{$q}%");
            })
            ->orderBy('apellido')
            ->limit(8)
            ->get(['id', 'legajo', 'nombre', 'apellido', 'dni', 'tipo']);

        return response()->json($sugerencias);
    }

    // ── Exportar Excel ────────────────────────────────────────────────────────

    public function exportarExcel(Request $request)
    {
        $this->authorize('viewAny', Personal::class);

        $tipo = $request->get('tipo', 'todos');
        $q    = trim((string) $request->get('q', ''));
        $personal = $this->obtenerParaExportar($tipo, $q);

        $nombreArchivo = 'personal_' . $tipo . '_' . now()->format('Y-m-d') . '.xlsx';

        return Excel::download(new PersonalExport($personal), $nombreArchivo);
    }

    // ── Exportar PDF ──────────────────────────────────────────────────────────

    public function exportarPdf(Request $request)
    {
        $this->authorize('viewAny', Personal::class);

        $tipo = $request->get('tipo', 'todos');
        $q    = trim((string) $request->get('q', ''));
        $personal = $this->obtenerParaExportar($tipo, $q);

        $titulos = [
            'todos'      => 'Personal de la Institución',
            'docente'    => 'Personal Docente',
            'no_docente' => 'Personal No Docente',
        ];

        $pdf = Pdf::loadView('pdf.personal', [
            'personal' => $personal,
            'titulo'   => $titulos[$tipo] ?? $titulos['todos'],
        ])->setPaper('a4', 'landscape');

        $nombreArchivo = 'personal_' . $tipo . '_' . now()->format('Y-m-d') . '.pdf';

        return $pdf->download($nombreArchivo);
    }

    private function obtenerParaExportar(string $tipo, string $q = '')
    {
        return Personal::with([
                'usuario.role',
                'seccionesTitular' => fn ($q2) => $q2->whereHas(
                    'cicloLectivo',
                    fn ($c) => $c->where('estado', 'activo')
                ),
            ])
            ->when(in_array($tipo, ['docente', 'no_docente']), fn ($query) => $query->where('tipo', $tipo))
            ->when($q !== '', function ($query) use ($q) {
                $query->where(function ($sub) use ($q) {
                    $sub->where('nombre', 'like', "%{$q}%")
                        ->orWhere('apellido', 'like', "%{$q}%")
                        ->orWhere('dni', 'like', "%{$q}%")
                        ->orWhere('legajo', 'like', "%{$q}%");
                });
            })
            ->orderBy('apellido')
            ->get();
    }

    public function create()
    {
        $this->authorize('create', Personal::class);

        $roles = Role::whereIn('nombre', ['DOCENTE', 'SECRETARIO', 'DIRECTOR', 'ADMIN_TI'])->get();

        return Inertia::render('Personal/Create', [
            'roles' => $roles,
        ]);
    }

    public function store(StorePersonalRequest $request)
    {
        $this->authorize('create', Personal::class);

        $validated = $request->validated();

        $passwordTemporal = Str::random(12);

        $user = User::create([
            'name'     => $validated['nombre'] . ' ' . $validated['apellido'],
            'email'    => $validated['email'],
            'password' => Hash::make($passwordTemporal),
            'role_id'  => $validated['role_id'],
            'activo'   => true,
        ]);

        $personal = Personal::create([
            'user_id'           => $user->id,
            'legajo'            => $this->generarLegajo(),
            'nombre'            => $validated['nombre'],
            'apellido'          => $validated['apellido'],
            'dni'               => $validated['dni'],
            'tipo'              => $validated['tipo'],
            'cargo'             => $validated['cargo'] ?? null,
            'titulo'            => $validated['titulo'] ?? null,
            'cupof'             => $validated['cupof'] ?? null,
            'funcion'           => $validated['funcion'] ?? null,
            'condicion_laboral' => $validated['condicion_laboral'] ?? null,
            'fecha_ingreso'     => $validated['fecha_ingreso'],
            'fecha_baja'        => $validated['fecha_baja'] ?? null,
            'domicilio'         => $validated['domicilio'] ?? null,
            'telefono'          => $validated['telefono'] ?? null,
            'datos_medicos'     => $validated['datos_medicos'] ?? null,
            'observaciones'     => $validated['observaciones'] ?? null,
            'situacion_revista' => 'activo',
        ]);

        Auditoria::registrar('personal', 'crear', $personal->id, null, $personal->toArray());

        Mail::to($user->email)->queue(new BienvenidaMail($user, $passwordTemporal));

        return redirect()->route('personal.index')
            ->with('success', "Personal {$personal->legajo} creado. Email con credenciales enviado.");
    }

    public function show(Personal $personal)
    {
        $this->authorize('view', $personal);

        return Inertia::render('Personal/Show', [
            'personal' => $personal->load([
                'usuario.role',
                'licencias',
                'documentos.subidoPor',
                'seccionesTitular' => fn ($q) => $q->whereHas(
                    'cicloLectivo',
                    fn ($c) => $c->where('estado', 'activo')
                ),
            ]),
        ]);
    }

    public function edit(Personal $personal)
    {
        $this->authorize('update', $personal);

        $roles = Role::whereIn('nombre', ['DOCENTE', 'SECRETARIO', 'DIRECTOR', 'ADMIN_TI'])->get();

        return Inertia::render('Personal/Edit', [
            'personal' => $personal->load('usuario', 'documentos.subidoPor'),
            'roles'    => $roles,
        ]);
    }

    public function update(UpdatePersonalRequest $request, Personal $personal)
    {
        $this->authorize('update', $personal);

        $validated = $request->validated();
        $anterior  = $personal->toArray();

        $personal->usuario->update([
            'name'    => $validated['nombre'] . ' ' . $validated['apellido'],
            'email'   => $validated['email'],
            'role_id' => $validated['role_id'],
        ]);

        $personal->update([
            'nombre'            => $validated['nombre'],
            'apellido'          => $validated['apellido'],
            'cargo'             => $validated['cargo'] ?? null,
            'titulo'            => $validated['titulo'] ?? null,
            'cupof'             => $validated['cupof'] ?? null,
            'funcion'           => $validated['funcion'] ?? null,
            'condicion_laboral' => $validated['condicion_laboral'] ?? null,
            'situacion_revista' => $validated['situacion_revista'],
            'fecha_baja'        => $validated['fecha_baja'] ?? null,
            'domicilio'         => $validated['domicilio'] ?? null,
            'telefono'          => $validated['telefono'] ?? null,
            'email_personal'    => $validated['email_personal'] ?? null,
            'datos_medicos'     => $validated['datos_medicos'] ?? null,
            'observaciones'     => $validated['observaciones'] ?? null,
        ]);

        Auditoria::registrar('personal', 'editar', $personal->id, $anterior, $personal->fresh()->toArray());

        return redirect()->route('personal.index')
            ->with('success', 'Personal actualizado exitosamente.');
    }

    public function destroy(Personal $personal)
    {
        $this->authorize('delete', $personal);

        Auditoria::registrar('personal', 'desactivar', $personal->id, $personal->toArray(), null);

        $personal->usuario->update(['activo' => false]);
        $personal->update([
            'situacion_revista' => 'jubilado',
            'fecha_baja'        => $personal->fecha_baja ?? now()->toDateString(),
        ]);

        return redirect()->route('personal.index')
            ->with('success', 'Personal desactivado del sistema.');
    }

    /**
     * Da de baja a un agente desde el modal de "Baja" del listado: pide el
     * motivo (Licencia / Renuncia / Jubilación / Otros), la fecha de baja y,
     * opcionalmente, un documento respaldatorio (ej: telegrama de renuncia,
     * certificado de jubilación).
     */
    public function darDeBaja(Request $request, Personal $personal)
    {
        $this->authorize('delete', $personal);

        $validated = $request->validate([
            'motivo_baja'     => ['required', Rule::in(['licencia', 'renuncia', 'jubilacion', 'otros'])],
            'fecha_baja'      => ['required', 'date'],
            'tipo_documento'  => ['nullable', Rule::in(['dni', 'titulo', 'cupof', 'cv', 'certificado_medico', 'otro'])],
            'documento'       => ['nullable', 'file', 'mimes:pdf,jpg,jpeg,png,webp', 'max:10240'],
        ], [
            'motivo_baja.required' => 'Elegí el motivo de la baja.',
            'documento.mimes'      => 'Solo se aceptan archivos PDF, JPG, PNG o WEBP.',
            'documento.max'        => 'El archivo no puede superar los 10 MB.',
        ]);

        $anterior = $personal->toArray();

        // "Licencia" es una ausencia que puede revertirse (la persona sigue
        // en la nómina); el resto de los motivos se consideran una baja
        // definitiva del cargo.
        $nuevaSituacion = $validated['motivo_baja'] === 'licencia' ? 'licencia' : 'jubilado';

        $personal->update([
            'situacion_revista' => $nuevaSituacion,
            'motivo_baja'       => $validated['motivo_baja'],
            'fecha_baja'        => $validated['fecha_baja'],
        ]);

        // Solo se bloquea el login si la baja es definitiva; en licencia
        // la persona puede seguir entrando al sistema.
        if ($personal->usuario) {
            $personal->usuario->update(['activo' => $nuevaSituacion === 'licencia']);
        }

        if ($request->hasFile('documento')) {
            $archivo = $request->file('documento');
            $nombreOriginal = $archivo->getClientOriginalName();
            $mimeType = $archivo->getMimeType();
            $tamano = $archivo->getSize();

            // Cifrado AES-256 (mismo patrón que Documentos, Licencias y el resto de PersonalDocumento)
            $archivoEncriptado = $this->encriptacionService->encriptarYAlmacenar(
                $archivo,
                'personal',
                $nombreOriginal
            );

            PersonalDocumento::create([
                'personal_id'     => $personal->id,
                'tipo'            => $validated['tipo_documento'] ?? 'otro',
                'nombre_original' => $nombreOriginal,
                'ruta'            => $archivoEncriptado['ruta'],
                'archivo_hash'    => $archivoEncriptado['hash'],
                'mime_type'       => $mimeType,
                'tamano'          => $tamano,
                'subido_por'      => $request->user()->id,
            ]);
        }

        Auditoria::registrar('personal', 'baja', $personal->id, $anterior, $personal->fresh()->toArray());

        return redirect()->route('personal.index')
            ->with('success', 'Personal dado de baja correctamente.');
    }

    private function generarLegajo(): string
    {
        $ultimo = Personal::max('legajo');
        $numero = $ultimo ? ((int) substr($ultimo, 3)) + 1 : 1;
        return 'LEG' . str_pad($numero, 6, '0', STR_PAD_LEFT);
    }
}