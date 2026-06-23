<?php

namespace App\Events;

use App\Models\Service;
use Illuminate\Broadcasting\Channel;
use Illuminate\Broadcasting\InteractsWithSockets;
use Illuminate\Contracts\Broadcasting\ShouldBroadcastNow;
use Illuminate\Foundation\Events\Dispatchable;
use Illuminate\Queue\SerializesModels;

class LitsMisAJour implements ShouldBroadcastNow
{
    use Dispatchable, InteractsWithSockets, SerializesModels;

    public function __construct(public Service $service)
    {
    }

    public function broadcastOn(): array
    {
        // Canaux publics : carte globale + établissement concerné.
        return [
            new Channel('disponibilite'),
            new Channel('etablissement.'.$this->service->etablissement_id),
        ];
    }

    public function broadcastAs(): string
    {
        return 'lits.maj';
    }

    public function broadcastWith(): array
    {
        // Agrégat de l'établissement (recalculé) pour permettre la maj du marqueur sur la carte.
        $etablissement = $this->service->etablissement()->with('services')->first();

        return [
            'service_id' => $this->service->id,
            'service_nom' => $this->service->nom,
            'etablissement_id' => $this->service->etablissement_id,
            'service_lits_disponibles' => $this->service->lits_disponibles,
            'service_lits_total' => $this->service->lits_total,
            'service_statut' => $this->service->statut_dispo,
            // Totaux établissement
            'lits_disponibles' => $etablissement?->lits_disponibles ?? 0,
            'lits_total' => $etablissement?->lits_total ?? 0,
            'statut' => $etablissement?->statut_dispo ?? 'full',
        ];
    }
}
