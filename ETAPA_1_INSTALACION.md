# 🚀 Completar ETAPA 1 - Gestión Administrativa del Personal

## ✅ Resumen de cambios realizados

Esta guía detalla todos los cambios necesarios para completar la Etapa 1 con las 3 mejoras faltantes:

1. **Envío de Email con Credenciales** ✅
2. **Scheduler para Backup Automático** ✅
3. **Encriptación de Adjuntos (AES-256)** ✅

---

## 📋 ARCHIVOS CREADOS

### 1️⃣ Mailable - `app/Mail/BienvenidaMail.php`
Clase para enviar emails a nuevo personal con credenciales temporales.

### 2️⃣ Vista de Email - `resources/views/emails/bienvenida.blade.php`
Template HTML profesional para el email de bienvenida.

### 3️⃣ Console Kernel - `app/Console/Kernel.php`
Configuración del scheduler de Laravel para ejecutar backups automáticos a las 02:00 hs.

### 4️⃣ Service de Encriptación - `app/Services/EncriptacionService.php`
Servicio reutilizable para:
- Encriptar archivos con AES-256-CBC
- Almacenar con metadata y hash SHA-256
- Desencriptar bajo demanda

### 5️⃣ Migración - `database/migrations/2026_06_01_000001_add_encryption_hashes.php`
Agrega campos `archivo_hash` y `adjunto_hash` a tablas de documentos y licencias.

---

## 📝 ARCHIVOS MODIFICADOS

| Archivo | Cambios |
|---------|---------|
| `app/Http/Controllers/PersonalController.php` | Importar BienvenidaMail, habilitar Mail::to()->queue() |
| `app/Http/Controllers/DocumentoController.php` | Integrar EncriptacionService en store/update/destroy |
| `app/Http/Controllers/LicenciaPersonalController.php` | Integrar EncriptacionService en store/destroy, agregar método descargarAdjunto |
| `app/Models/Documento.php` | Agregar 'archivo_hash' a $fillable |
| `app/Models/LicenciaPersonal.php` | Agregar 'adjunto_hash' a $fillable |
| `app/Console/Commands/RealizarBackup.php` | Agregar cifrado AES-256 a backups |
| `routes/web.php` | Agregar rutas de descarga: descargar-adjunto, documentos.descargar |

---

## 🔧 INSTRUCCIONES DE INSTALACIÓN

### Paso 1: Configurar Disco Privado de Storage

Laravel necesita un disco privado para almacenar archivos encriptados sin acceso web directo.

**Editar: `config/filesystems.php`**

```php
'disks' => [
    'local' => [
        'driver' => 'local',
        'root'   => storage_path('app'),
        'url'    => env('APP_URL').'/storage',
        'visibility' => 'private',
    ],

    'private' => [              // ← NUEVO: Disco privado
        'driver' => 'local',
        'root'   => storage_path('app/private'),
        'visibility' => 'private',
    ],

    'public' => [
        'driver' => 'local',
        'root'   => storage_path('app/public'),
        'url'    => env('APP_URL').'/storage',
        'visibility' => 'public',
    ],
    // ... resto de discos
];
```

### Paso 2: Crear Directorio Privado

```bash
mkdir -p storage/app/private/encrypted/{documentos,licencias,backups}
chmod 700 storage/app/private
```

### Paso 3: Configurar Mail

Laravel incluye mailables de forma nativa. Configura tu proveedor de email en `.env`:

**Opciones comunes:**

```env
# Opción 1: SMTP (recomendado)
MAIL_DRIVER=smtp
MAIL_HOST=smtp.gmail.com
MAIL_PORT=587
MAIL_USERNAME=tu-email@gmail.com
MAIL_PASSWORD=tu-contraseña-o-app-key
MAIL_ENCRYPTION=tls
MAIL_FROM_ADDRESS=noreply@escuela.edu.ar
MAIL_FROM_NAME="Sistema Escolar"

# Opción 2: Log (para desarrollo)
MAIL_DRIVER=log

# Opción 3: Mailgun, SendGrid, etc.
MAIL_DRIVER=mailgun
MAILGUN_DOMAIN=sandbox123.mailgun.org
MAILGUN_SECRET=key-xxx
```

### Paso 4: Configurar Queue para Email

Los emails se envían en background vía queue. Configura en `.env`:

```env
QUEUE_CONNECTION=database
```

**Crear tabla de jobs:**

```bash
php artisan queue:table
php artisan migrate
```

**Ejecutar queue worker** (en otro terminal):

```bash
php artisan queue:work --tries=3
```

### Paso 5: Ejecutar Migraciones

```bash
php artisan migrate
```

Esto agregará los campos `archivo_hash` y `adjunto_hash` a las tablas.

### Paso 6: Configurar Scheduler

Para que backups se ejecuten automáticamente a las 02:00 hs, agrega un cron job en tu servidor:

**Linux/Mac - editar crontab:**

```bash
crontab -e
```

**Agregar línea:**

```cron
* * * * * cd /ruta/al/proyecto && php artisan schedule:run >> /dev/null 2>&1
```

Esto ejecuta `php artisan schedule:run` cada minuto, que luego despachará los comandos según el horario configurado en `Kernel.php`.

**Para desarrollo local (Windows/Mac/Linux):**

```bash
# Terminal 1
php artisan serve

# Terminal 2 - Ejecutar scheduler
php artisan schedule:work
```

---

## 🧪 PRUEBAS

### Test 1: Crear Personal (Email + Encriptación)

```bash
# Crear un usuario nuevo desde la UI o:
php artisan tinker
```

```php
$p = \App\Models\Personal::create([
    'user_id' => \App\Models\User::create([
        'name' => 'Test User',
        'email' => 'test@example.com',
        'password' => Hash::make('password'),
        'role_id' => 1,
    ])->id,
    'nombre' => 'Test',
    'apellido' => 'User',
    'dni' => '12345678',
    'tipo' => 'docente',
]);
```

✅ Debería ver mensaje: "Email con credenciales enviado a test@example.com"

### Test 2: Backup Manual

```bash
php artisan backup:realizar --tipo=manual
```

Debería ver:
- ✅ "Backup cifrado completado: backup_YYYY-MM-DD_HH-MM-SS.sql.enc"
- ✅ "SHA-256: [hash]"

### Test 3: Backup Automático (Scheduler)

```bash
# Probar que el scheduler funciona
php artisan schedule:work

# En otra terminal a las 02:00 hs (o ahora para test)
php artisan backup:realizar --tipo=automatico
```

### Test 4: Encriptación de Documentos

1. Ir a Documentos → Crear
2. Subir un archivo PDF
3. Guardar documento
4. Descargar: debería funcionar sin errores
5. Verificar que el archivo en `storage/app/private/encrypted/documentos/` está encriptado

### Test 5: Encriptación de Licencias

1. Ir a Licencias → Crear
2. Subir un PDF/JPG como adjunto
3. Guardar licencia
4. Descargar adjunto: debería funcionar
5. Verificar que el archivo en `storage/app/private/encrypted/licencias/` está encriptado

---

## 🔐 SEGURIDAD

### Verificación de Integridad

Todos los archivos encriptados tienen:
- **AES-256-CBC** (según `APP_KEY` en `.env`)
- **SHA-256 hash** almacenado para verificar que no hayan sido alterados
- **Metadata JSON** con nombre original, mime type, etc.

### Almacenamiento

- Archivos sensibles: `storage/app/private/encrypted/`
- NO son accesibles vía web directamente
- Solo se desencriptan bajo demanda
- Logs de descarga en auditoría

---

## 📊 VERIFICAR PROGRESO

```bash
# Verificar migraciones
php artisan migrate:status

# Verificar scheduler
php artisan schedule:list

# Verificar encriptación
ls -la storage/app/private/encrypted/

# Verificar queue
php artisan queue:listen

# Verificar backups
ls -la storage/app/backups/
```

---

## 🐛 Troubleshooting

### Email no se envía

```bash
# 1. Verificar config
php artisan tinker
>>> config('mail.driver')
>>> config('mail.from')

# 2. Ver jobs en queue
php artisan queue:failed

# 3. Ejecutar queue manually
php artisan queue:work
```

### Scheduler no ejecuta

```bash
# Verificar que cron está activo
crontab -l | grep schedule:run

# Ejecutar manualmente
php artisan schedule:run

# Ver logs
tail -f storage/logs/laravel.log
```

### Archivo no se desencripta

```bash
# Verificar hash
php artisan tinker
>>> \App\Models\Documento::find(1)->archivo_hash
>>> \Illuminate\Support\Facades\Storage::disk('private')->get('encrypted/documentos/...')
```

---

## 📈 Próximos Pasos (Etapa 2)

- [ ] Exportación a Excel (Maatwebsite/Excel)
- [ ] Escala conceptual de calificaciones
- [ ] Dashboard con KPIs
- [ ] Reportes avanzados

---

**✅ ETAPA 1 COMPLETADA** con encriptación, email y backups automáticos.
