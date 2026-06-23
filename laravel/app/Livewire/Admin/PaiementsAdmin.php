<?php

namespace App\Livewire\Admin;

use App\Models\Paiement;
use Livewire\Attributes\Layout;
use Livewire\Component;
use Livewire\WithPagination;

#[Layout('components.layouts.app')]
class PaiementsAdmin extends Component
{
    use WithPagination;

    public string $statut = '';

    public function render()
    {
        $paiements = Paiement::with('user')
            ->when($this->statut, fn ($q) => $q->where('statut', $this->statut))
            ->latest('created_at')
            ->paginate(15);

        return view('livewire.admin.paiements-admin', [
            'paiements' => $paiements,
            'totalValide' => (float) Paiement::where('statut', 'valide')->sum('montant'),
            'nbTransactions' => Paiement::count(),
        ])->title('Paiements');
    }
}
