<?php

namespace App\Notifications;

use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Notifications\Messages\MailMessage;
use Illuminate\Notifications\Notification;

/**
 * Notificación enviada al Director y Administrador TI cuando
 * el backup automático falla o no se ejecuta en el horario previsto.
 *
 * Referenciada en app/Console/Kernel.php → onFailure().
 */
class BackupFalloNotification extends Notification implements ShouldQueue
{
    use Queueable;

    public function __construct(
        private readonly string $motivo = 'Error desconocido',
        private readonly string $fecha  = '',
    ) {
        $this->fecha = $fecha ?: now()->format('d/m/Y H:i');
    }

    public function via(object $notifiable): array
    {
        return ['mail'];
    }

    public function toMail(object $notifiable): MailMessage
    {
        return (new MailMessage)
            ->subject('⚠️ Fallo en backup automático — ' . config('app.name'))
            ->greeting('Alerta del sistema')
            ->line('El **backup automático** programado para las 02:00 hs **no se ejecutó correctamente**.')
            ->line('**Fecha y hora del error:** ' . $this->fecha)
            ->line('**Motivo:** ' . $this->motivo)
            ->line('Por favor revisá el panel de seguridad y ejecutá un backup manual a la brevedad.')
            ->action('Ir al panel de backup', url('/backup'))
            ->line('Este es un mensaje automático generado por el sistema de gestión escolar.');
    }
}
