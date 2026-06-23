<?php

namespace App\Livewire\Admin;

use App\Models\Commentaire;
use App\Models\Etablissement;
use App\Models\OperateurSante;
use App\Models\Paiement;
use App\Models\Rendezvous;
use App\Models\Service;
use App\Models\User;
use Livewire\Attributes\Layout;
use Livewire\Component;

#[Layout('components.layouts.app')]
class Dashboard extends Component
{
    public function render()
    {
        $repartition = Etablissement::selectRaw('type, count(*) as total')->groupBy('type')->pluck('total', 'type');

        return view('livewire.admin.dashboard', [
            'stats' => [
                'utilisateurs' => User::count(),
                'etablissements' => Etablissement::count(),
                'lits' => (int) Service::sum('lits_disponibles'),
                'rendezvous' => Rendezvous::count(),
                'revenus' => (float) Paiement::where('statut', 'valide')->sum('montant'),
            ],
            'aValider' => OperateurSante::where('valide', false)->count(),
            'avisEnAttente' => Commentaire::where('visible', false)->count(),
            'repartition' => $repartition,
            'dernieresInscriptions' => User::latest()->limit(5)->get(),
        ])->title('Tableau de bord');
    }
}
