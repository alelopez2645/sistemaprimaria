<?php

namespace App\Notifications;

use Illuminate\Bus\Queueable;
use Illuminate\Notifications\Messages\MailMessage;
use Illuminate\Notifications\Notification;

/**
 * Notifica al administrador cuando un backup falla.
 *
 * CORRECCIÓN: el constructor ahora acepta un parámetro $motivo (string)
 * para que pueda instanciarse tanto desde el Kernel (scheduler) como
 * desde el comando RealizarBackup, sin errores de argumentos faltantes.
 */
class BackupFalloNotification extends Notification
{
    use Queueable;

    public function __construct(
        private readonly string $motivo = 'Error desconocido'
    ) {}

    public function via(object $notifiable): array
    {
        return ['mail'];
    }

    public function toMail(object $notifiable): MailMessage
    {
        return (new MailMessage)
            ->subject('[ALERTA] Fallo en backup automático — ' . config('app.name'))
            ->error()
            ->greeting('⚠️ El backup automático falló')
            ->line('Se produjo un error durante la ejecución del backup programado:')
            ->line('**' . $this->motivo . '**')
            ->line('Verificá el panel de administración para más detalles.')
            ->action('Ver panel de backup', url('/backup'))
            ->line('Este mensaje es automático. No respondas este correo.');
    }
}
