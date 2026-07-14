<?php

namespace App\Jobs;

use App\Services\FcmService;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Bus\Dispatchable;
use Illuminate\Queue\InteractsWithQueue;
use Illuminate\Queue\SerializesModels;
use Illuminate\Support\Facades\Log;

class EnviarPushJob implements ShouldQueue
{
    use Dispatchable, InteractsWithQueue, Queueable, SerializesModels;

    public int $tries   = 2;
    public int $timeout = 30;

    public function __construct(
        private readonly array  $tokens,
        private readonly string $titulo,
        private readonly string $cuerpo,
        private readonly array  $data = [],
    ) {}

    public function handle(FcmService $fcm): void
    {
        if (empty($this->tokens)) return;

        $ok = $fcm->sendToMany($this->tokens, $this->titulo, $this->cuerpo, $this->data);

        if (! $ok) {
            Log::warning('EnviarPushJob: algunos tokens fallaron.', [
                'titulo'  => $this->titulo,
                'tokens'  => count($this->tokens),
            ]);
        }
    }

    public function failed(\Throwable $exception): void
    {
        Log::error('EnviarPushJob failed: ' . $exception->getMessage());
    }
}
