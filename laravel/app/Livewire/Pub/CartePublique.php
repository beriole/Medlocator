<?php

namespace App\Livewire\Pub;

use App\Models\Etablissement;
use Livewire\Attributes\Layout;
use Livewire\Attributes\Title;
use Livewire\Attributes\Url;
use Livewire\Component;

#[Layout('components.layouts.public')]
#[Title('Carte des hôpitaux — MedLocator')]
class CartePublique extends Component
{
    #[Url]
    public string $type = '';

    public function render()
    {
        $etablissements = Etablissement::with('services')
            ->where('etat', 'actif')
            ->when($this->type, fn ($q) => $q->where('type', $this->type))
            ->get();

        return view('livewire.pub.carte-publique', compact('etablissements'));
    }
}
