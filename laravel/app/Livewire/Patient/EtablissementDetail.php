<?php

namespace App\Livewire\Patient;

use App\Models\Commentaire;
use App\Models\Etablissement;
use App\Models\Rendezvous;
use App\Models\Specialiste;
use App\Services\NotificationService;
use Livewire\Attributes\Layout;
use Livewire\Attributes\Validate;
use Livewire\Component;

#[Layout('components.layouts.app')]
class EtablissementDetail extends Component
{
    public Etablissement $etablissement;

    // Formulaire RDV
    public bool $showRdv = false;
    #[Validate('required|exists:specialistes,id')]
    public $specialiste_id = '';
    #[Validate('required|string|max:255')]
    public string $objet = '';
    #[Validate('required|date|after:now')]
    public string $date_rdv = '';

    // Formulaire avis
    public bool $showAvis = false;
    #[Validate('required|integer|min:1|max:5')]
    public int $note = 5;
    #[Validate('nullable|string|max:200')]
    public string $avisObjet = '';
    #[Validate('required|string|max:1000')]
    public string $avisMessage = '';

    public function mount(Etablissement $etablissement): void
    {
        $this->etablissement = $etablissement;
    }

    public function prendreRdv(NotificationService $notifications): void
    {
        $this->validateOnly('specialiste_id');
        $this->validateOnly('objet');
        $this->validateOnly('date_rdv');

        $specialiste = Specialiste::where('etablissement_id', $this->etablissement->id)
            ->findOrFail($this->specialiste_id);

        $rdv = Rendezvous::create([
            'patient_id' => auth()->id(),
            'specialiste_id' => $specialiste->id,
            'etablissement_id' => $this->etablissement->id,
            'objet' => $this->objet,
            'date_rdv' => $this->date_rdv,
            'statut' => 'en_attente',
        ]);

        $notifications->envoyer(
            auth()->id(),
            'rendezvous',
            "Votre demande de rendez-vous du {$rdv->date_rdv->format('d/m/Y H\hi')} avec {$specialiste->nom_complet} a été enregistrée.",
            ['rendezvous_id' => $rdv->id]
        );

        $this->reset(['showRdv', 'specialiste_id', 'objet', 'date_rdv']);
        $this->dispatch('toast', message: 'Rendez-vous demandé avec succès.', type: 'success');
    }

    public function laisserAvis(): void
    {
        $this->validateOnly('note');
        $this->validateOnly('avisObjet');
        $this->validateOnly('avisMessage');

        Commentaire::create([
            'patient_id' => auth()->id(),
            'etablissement_id' => $this->etablissement->id,
            'note' => $this->note,
            'objet' => $this->avisObjet ?: null,
            'message' => $this->avisMessage,
            'visible' => false, // modéré par l'admin avant publication
        ]);

        $this->reset(['showAvis', 'note', 'avisObjet', 'avisMessage']);
        $this->note = 5;
        $this->dispatch('toast', message: 'Merci ! Votre avis sera publié après modération.', type: 'success');
    }

    public function render()
    {
        $this->etablissement->load([
            'services' => fn ($q) => $q->orderBy('nom'),
            'specialistes' => fn ($q) => $q->orderBy('nom'),
            'commentaires' => fn ($q) => $q->where('visible', true)->latest()->limit(8),
        ]);

        return view('livewire.patient.etablissement-detail')
            ->title($this->etablissement->nom);
    }
}
