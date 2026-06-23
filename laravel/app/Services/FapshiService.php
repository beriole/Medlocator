<?php

namespace App\Services;

use Illuminate\Support\Facades\Http;

/**
 * Intégration de l'API de paiement Fapshi (https://docs.fapshi.com).
 * Bascule automatiquement en MODE SIMULATION tant que les clés ne sont pas
 * configurées : tout le flux fonctionne en local. Le passage en réel se fait
 * en renseignant FAPSHI_API_USER / FAPSHI_API_KEY dans le .env.
 */
class FapshiService
{
    public function configure(): bool
    {
        return ! empty(config('services.fapshi.user')) && ! empty(config('services.fapshi.key'));
    }

    protected function http()
    {
        return Http::baseUrl(rtrim(config('services.fapshi.base_url'), '/'))
            ->withHeaders([
                'apiuser' => config('services.fapshi.user'),
                'apikey' => config('services.fapshi.key'),
            ])
            ->acceptJson();
    }

    /**
     * Paiement direct (push USSD Orange Money / MTN MoMo sur le téléphone).
     * `$phone` au format Cameroun 6XXXXXXXX.
     *
     * @return array{simulated:bool,transId:string}
     */
    public function directPay(int $amount, string $phone, ?string $medium, array $meta = []): array
    {
        if (! $this->configure()) {
            return ['simulated' => true, 'transId' => 'SIM-'.now()->timestamp.'-'.($meta['externalId'] ?? '')];
        }

        $res = $this->http()->post('/direct-pay', array_merge([
            'amount' => $amount,
            'phone' => $phone,
            'medium' => $medium,
        ], $meta));

        $res->throw();

        return ['simulated' => false, 'transId' => $res->json('transId')];
    }

    /**
     * Statut d'une transaction (CREATED, PENDING, SUCCESSFUL, FAILED, EXPIRED).
     */
    public function paymentStatus(string $transId): array
    {
        if (! $this->configure()) {
            return ['transId' => $transId, 'status' => 'SUCCESSFUL', 'simulated' => true];
        }

        return $this->http()->get("/payment-status/{$transId}")->throw()->json();
    }
}
