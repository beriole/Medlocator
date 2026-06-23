<?php

namespace App\Livewire\Pub;

use App\Models\Etablissement;
use App\Models\Service;
use App\Models\Specialiste;
use Livewire\Attributes\Layout;
use Livewire\Attributes\Title;
use Livewire\Component;

#[Layout('components.layouts.public')]
#[Title('MedLocator — Disponibilité hospitalière en temps réel à Yaoundé')]
class Accueil extends Component
{
    public function render()
    {
        $stats = [
            'etablissements' => Etablissement::where('etat', 'actif')->count(),
            'lits' => (int) Service::sum('lits_disponibles'),
            'specialistes' => Specialiste::where('statut', 'disponible')->count(),
            'quartiers' => Etablissement::whereNotNull('quartier')->distinct('quartier')->count('quartier'),
        ];

        $etablissements = Etablissement::with('services')
            ->where('etat', 'actif')
            ->get()
            ->sortByDesc->lits_disponibles
            ->take(3);

        return view('livewire.pub.accueil', compact('stats', 'etablissements'));
    }
}
