<?php

namespace App\Livewire\Pub;

use App\Models\Etablissement;
use Livewire\Attributes\Layout;
use Livewire\Component;

#[Layout('components.layouts.public')]
class EtablissementPublic extends Component
{
    public Etablissement $etablissement;

    public function mount(Etablissement $etablissement): void
    {
        $this->etablissement = $etablissement->load([
            'services' => fn ($q) => $q->orderBy('nom'),
            'specialistes' => fn ($q) => $q->orderBy('nom'),
            'commentaires' => fn ($q) => $q->where('visible', true)->latest()->limit(6),
            'commentaires.patient.user',
        ]);
    }

    public function render()
    {
        return view('livewire.pub.etablissement-public')
            ->title($this->etablissement->nom.' — MedLocator');
    }
}
