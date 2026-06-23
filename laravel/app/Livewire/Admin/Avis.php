<?php

namespace App\Livewire\Admin;

use App\Models\Commentaire;
use Livewire\Attributes\Layout;
use Livewire\Component;

#[Layout('components.layouts.app')]
class Avis extends Component
{
    public string $filtre = 'attente';

    public function publier(int $id): void
    {
        Commentaire::findOrFail($id)->update(['visible' => true]);
        $this->dispatch('toast', message: 'Avis publié.', type: 'success');
    }

    public function masquer(int $id): void
    {
        Commentaire::findOrFail($id)->update(['visible' => false]);
        $this->dispatch('toast', message: 'Avis masqué.', type: 'success');
    }

    public function supprimer(int $id): void
    {
        Commentaire::findOrFail($id)->delete();
        $this->dispatch('toast', message: 'Avis supprimé.', type: 'success');
    }

    public function render()
    {
        $avis = Commentaire::with(['patient.user', 'etablissement', 'specialiste'])
            ->when($this->filtre === 'attente', fn ($q) => $q->where('visible', false))
            ->when($this->filtre === 'publies', fn ($q) => $q->where('visible', true))
            ->latest()
            ->get();

        return view('livewire.admin.avis', compact('avis'))->title('Modération des avis');
    }
}
