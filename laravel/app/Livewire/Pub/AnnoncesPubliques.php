<?php

namespace App\Livewire\Pub;

use App\Models\Annonce;
use Livewire\Attributes\Layout;
use Livewire\Attributes\Title;
use Livewire\Component;
use Livewire\WithPagination;

#[Layout('components.layouts.public')]
#[Title('Annonces — MedLocator')]
class AnnoncesPubliques extends Component
{
    use WithPagination;

    public string $type = '';

    public function render()
    {
        $annonces = Annonce::with('operateur.etablissement')
            ->visibles()
            ->when($this->type, fn ($q) => $q->where('type_annonce', $this->type))
            ->orderByDesc('is_boostee')
            ->latest()
            ->paginate(9);

        return view('livewire.pub.annonces-publiques', compact('annonces'));
    }
}
