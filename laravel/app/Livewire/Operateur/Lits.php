<?php

namespace App\Livewire\Operateur;

use App\Models\Service;
use App\Services\DisponibiliteService;
use Livewire\Attributes\Layout;
use Livewire\Component;

#[Layout('components.layouts.app')]
class Lits extends Component
{
    public ?int $editId = null;
    public int $lits_total = 0;
    public int $lits_disponibles = 0;
    public int $lits_occupes = 0;
    public int $lits_maintenance = 0;
    public string $statut_service = 'ouvert';

    // Création de service
    public bool $showCreate = false;
    public string $nom = '';
    public string $type_service = 'medecine_generale';

    protected function etablissementId(): int
    {
        return auth()->user()->operateur->etablissement_id;
    }

    public function editer(int $id): void
    {
        $service = Service::where('etablissement_id', $this->etablissementId())->findOrFail($id);
        $this->editId = $service->id;
        $this->lits_total = $service->lits_total;
        $this->lits_disponibles = $service->lits_disponibles;
        $this->lits_occupes = $service->lits_occupes;
        $this->lits_maintenance = $service->lits_maintenance;
        $this->statut_service = $service->statut_service;
    }

    public function annulerEdition(): void
    {
        $this->reset(['editId', 'lits_total', 'lits_disponibles', 'lits_occupes', 'lits_maintenance', 'statut_service']);
        $this->statut_service = 'ouvert';
    }

    public function enregistrer(DisponibiliteService $dispo): void
    {
        $data = $this->validate([
            'lits_total' => 'required|integer|min:0|max:1000',
            'lits_disponibles' => 'required|integer|min:0|max:1000',
            'lits_occupes' => 'required|integer|min:0|max:1000',
            'lits_maintenance' => 'required|integer|min:0|max:1000',
            'statut_service' => 'required|in:ouvert,ferme,surcharge',
        ]);

        if ($data['lits_disponibles'] + $data['lits_occupes'] + $data['lits_maintenance'] > $data['lits_total']) {
            $this->addError('lits_disponibles', 'La somme dispo + occupés + maintenance dépasse le total.');
            return;
        }

        $service = Service::where('etablissement_id', $this->etablissementId())->findOrFail($this->editId);
        $dispo->mettreAJour($service, $data);

        $this->annulerEdition();
        $this->dispatch('toast', message: 'Disponibilité mise à jour et diffusée en temps réel.', type: 'success');
    }

    public function creerService(): void
    {
        $data = $this->validate([
            'nom' => 'required|string|max:120',
            'type_service' => 'required|in:urgences,reanimation,chirurgie,pediatrie,maternite,medecine_generale,autre',
        ]);

        Service::create([
            'etablissement_id' => $this->etablissementId(),
            'nom' => $data['nom'],
            'type_service' => $data['type_service'],
            'derniere_maj' => now(),
        ]);

        $this->reset(['showCreate', 'nom']);
        $this->type_service = 'medecine_generale';
        $this->dispatch('toast', message: 'Service créé.', type: 'success');
    }

    public function supprimer(int $id): void
    {
        Service::where('etablissement_id', $this->etablissementId())->findOrFail($id)->delete();
        $this->dispatch('toast', message: 'Service supprimé.', type: 'success');
    }

    public function render()
    {
        $services = Service::where('etablissement_id', $this->etablissementId())
            ->withCount('infrastructures')
            ->orderBy('nom')
            ->get();

        return view('livewire.operateur.lits', compact('services'))->title('Disponibilité des lits');
    }
}
