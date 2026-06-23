<?php

namespace App\Livewire\Operateur;

use App\Models\Demande;
use App\Models\Service;
use Livewire\Attributes\Layout;
use Livewire\Component;

#[Layout('components.layouts.app')]
class Dashboard extends Component
{
    public function render()
    {
        $operateur = auth()->user()->operateur;
        $etablissement = $operateur?->etablissement;
        $etabId = $etablissement?->id;

        $services = Service::where('etablissement_id', $etabId)->get();

        $demandesEnAttente = Demande::whereHas('service', fn ($q) => $q->where('etablissement_id', $etabId))
            ->where('statut', 'en_attente')->count();

        return view('livewire.operateur.dashboard', [
            'etablissement' => $etablissement,
            'services' => $services,
            'stats' => [
                'litsDispo' => (int) $services->sum('lits_disponibles'),
                'litsTotal' => (int) $services->sum('lits_total'),
                'services' => $services->count(),
                'demandes' => $demandesEnAttente,
            ],
        ])->title('Tableau de bord');
    }
}
