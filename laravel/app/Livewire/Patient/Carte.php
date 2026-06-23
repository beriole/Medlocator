<?php

namespace App\Livewire\Patient;

use App\Models\Etablissement;
use Livewire\Attributes\Layout;
use Livewire\Attributes\Url;
use Livewire\Component;

#[Layout('components.layouts.app')]
class Carte extends Component
{
    #[Url]
    public string $type = '';

    public function render()
    {
        $etablissements = Etablissement::with('services')
            ->where('etat', 'actif')
            ->when($this->type, fn ($q) => $q->where('type', $this->type))
            ->get();

        return view('livewire.patient.carte', compact('etablissements'))->title('Carte des hôpitaux');
    }
}
