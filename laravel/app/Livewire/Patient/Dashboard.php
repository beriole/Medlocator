<?php

namespace App\Livewire\Patient;

use App\Models\Etablissement;
use App\Models\Rendezvous;
use App\Models\Service;
use Livewire\Attributes\Layout;
use Livewire\Component;

#[Layout('components.layouts.app')]
class Dashboard extends Component
{
    public function render()
    {
        $patientId = auth()->id();

        $prochainRdv = Rendezvous::with(['specialiste', 'etablissement'])
            ->where('patient_id', $patientId)
            ->whereIn('statut', ['en_attente', 'confirme'])
            ->where('date_rdv', '>=', now())
            ->orderBy('date_rdv')
            ->first();

        $topEtablissements = Etablissement::with('services')
            ->where('etat', 'actif')
            ->get()
            ->sortByDesc->lits_disponibles
            ->take(4);

        return view('livewire.patient.dashboard', [
            'stats' => [
                'lits' => (int) Service::sum('lits_disponibles'),
                'etablissements' => Etablissement::where('etat', 'actif')->count(),
                'mesRdv' => Rendezvous::where('patient_id', $patientId)->whereIn('statut', ['en_attente', 'confirme'])->count(),
            ],
            'prochainRdv' => $prochainRdv,
            'topEtablissements' => $topEtablissements,
        ])->title('Tableau de bord');
    }
}
