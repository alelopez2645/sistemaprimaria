<?php

namespace App\Mail;

use App\Models\ConsultaPublica;
use Illuminate\Bus\Queueable;
use Illuminate\Mail\Mailable;
use Illuminate\Mail\Mailables\Content;
use Illuminate\Mail\Mailables\Envelope;
use Illuminate\Queue\SerializesModels;

class NuevaConsultaPublicaMail extends Mailable
{
    use Queueable, SerializesModels;

    public function __construct(
        public ConsultaPublica $consulta,
    ) {}

    public function envelope(): Envelope
    {
        return new Envelope(
            subject: 'Nueva consulta desde el sitio web - ' . $this->consulta->nombre,
            from: config('mail.from.address'),
        );
    }

    public function content(): Content
    {
        return new Content(
            view: 'emails.nueva-consulta',
            with: [
                'consulta' => $this->consulta,
            ],
        );
    }

    public function attachments(): array
    {
        return [];
    }
}
