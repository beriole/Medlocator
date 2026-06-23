<?php

namespace App\Livewire\Operateur;

use App\Models\Paiement;
use Livewire\Attributes\Layout;
use Livewire\Component;
use Livewire\WithPagination;

#[Layout('components.layouts.app')]
class Paiements extends Component
{
    use WithPagination;

    public function render()
    {
        $paiements = Paiement::where('user_id', auth()->id())
            ->latest('created_at')
            ->paginate(12);

        $total = Paiement::where('user_id', auth()->id())->where('statut', 'valide')->sum('montant');

        return view('livewire.operateur.paiements', compact('paiements', 'total'))->title('Mes paiements');
    }
}
