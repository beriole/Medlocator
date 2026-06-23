<?php

namespace App\Livewire\Patient;

use App\Models\Demande;
use App\Models\Etablissement;
use App\Models\Service;
use Livewire\Attributes\Layout;
use Livewire\Attributes\Validate;
use Livewire\Component;

#[Layout('components.layouts.app')]
class Demandes extends Component
{
    public bool $showForm = false;

    #[Validate('required|in:lit,rendezvous,information,urgence')]
    public string $type_demande = 'information';

    #[Validate('nullable|exists:etablissement,id')]
    public $etablissement_id = '';

    #[Validate('nullable|exists:service,id')]
    public $service_id = '';

    #[Validate('required|string|max:255')]
    public string $objet = '';

    #[Validate('nullable|string|max:1000')]
    public string $description = '';

    public function getServicesProperty()
    {
        return $this->etablissement_id
            ? Service::where('etablissement_id', $this->etablissement_id)->orderBy('nom')->get()
            : collect();
    }

    public function updatedEtablissementId(): void
    {
        $this->service_id = '';
    }

    public function enregistrer(): void
    {
        $this->validate();

        Demande::create([
            'patient_id' => auth()->id(),
            'service_id' => $this->service_id ?: null,
            'objet' => $this->objet,
            'description' => $this->description ?: null,
            'type_demande' => $this->type_demande,
            'statut' => 'en_attente',
        ]);

        $this->reset(['showForm', 'objet', 'description', 'etablissement_id', 'service_id']);
        $this->type_demande = 'information';
        $this->dispatch('toast', message: 'Demande envoyée avec succès.', type: 'success');
    }

    public function annuler(int $id): void
    {
        $demande = Demande::where('patient_id', auth()->id())->findOrFail($id);
        if (in_array($demande->statut, ['en_attente', 'en_cours'])) {
            $demande->update(['statut' => 'annulee']);
            $this->dispatch('toast', message: 'Demande annulée.', type: 'success');
        }
    }

    public function render()
    {
        $demandes = Demande::with('service.etablissement')
            ->where('patient_id', auth()->id())
            ->latest()
            ->get();

        return view('livewire.patient.demandes', [
            'demandes' => $demandes,
            'etablissements' => Etablissement::where('etat', 'actif')->orderBy('nom')->get(),
        ])->title('Mes demandes');
    }
}
