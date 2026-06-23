<?php

namespace App\Livewire\Patient;

use App\Models\Etablissement;
use Livewire\Attributes\Layout;
use Livewire\Attributes\Url;
use Livewire\Component;
use Livewire\WithPagination;

#[Layout('components.layouts.app')]
class Etablissements extends Component
{
    use WithPagination;

    #[Url(as: 'q')]
    public string $search = '';

    #[Url]
    public string $type = '';

    #[Url]
    public string $service = '';

    #[Url]
    public bool $dispoSeulement = false;

    public function updating($name): void
    {
        if (in_array($name, ['search', 'type', 'service', 'dispoSeulement'])) {
            $this->resetPage();
        }
    }

    public function reinitialiser(): void
    {
        $this->reset(['search', 'type', 'service', 'dispoSeulement']);
        $this->resetPage();
    }

    public function render()
    {
        $etablissements = Etablissement::with('services')
            ->where('etat', 'actif')
            ->when($this->search, fn ($q) => $q->where(fn ($w) => $w
                ->where('nom', 'like', "%{$this->search}%")
                ->orWhere('quartier', 'like', "%{$this->search}%")
                ->orWhere('adresse', 'like', "%{$this->search}%")))
            ->when($this->type, fn ($q) => $q->where('type', $this->type))
            ->when($this->service, fn ($q) => $q->whereHas('services', fn ($s) => $s->where('type_service', $this->service)))
            ->when($this->dispoSeulement, fn ($q) => $q->whereHas('services', fn ($s) => $s->where('lits_disponibles', '>', 0)))
            ->orderBy('nom')
            ->paginate(9);

        return view('livewire.patient.etablissements', compact('etablissements'))
            ->title('Rechercher un établissement');
    }
}
