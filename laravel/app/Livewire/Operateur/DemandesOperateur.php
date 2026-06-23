<?php

namespace App\Livewire\Operateur;

use App\Models\Demande;
use App\Services\NotificationService;
use Livewire\Attributes\Layout;
use Livewire\Component;

#[Layout('components.layouts.app')]
class DemandesOperateur extends Component
{
    public string $filtre = 'en_attente';

    protected function etablissementId(): int
    {
        return auth()->user()->operateur->etablissement_id;
    }

    public function traiter(int $id, string $statut, NotificationService $notifications): void
    {
        abort_unless(in_array($statut, ['en_cours', 'validee', 'rejetee']), 403);

        $demande = Demande::whereHas('service', fn ($q) => $q->where('etablissement_id', $this->etablissementId()))
            ->orWhereDoesntHave('service')
            ->findOrFail($id);

        $demande->update([
            'statut' => $statut,
            'operateur_id' => auth()->id(),
        ]);

        $libelle = ['en_cours' => 'prise en charge', 'validee' => 'validée', 'rejetee' => 'rejetée'][$statut];
        $notifications->envoyer(
            $demande->patient_id,
            'demande',
            "Votre demande « {$demande->objet} » a été {$libelle}.",
            ['demande_id' => $demande->id]
        );

        $this->dispatch('toast', message: "Demande {$libelle}.", type: 'success');
    }

    public function render()
    {
        $demandes = Demande::with(['patient.user', 'service'])
            ->where(fn ($q) => $q
                ->whereHas('service', fn ($s) => $s->where('etablissement_id', $this->etablissementId()))
                ->orWhere('operateur_id', auth()->id()))
            ->when($this->filtre !== 'tous', fn ($q) => $q->where('statut', $this->filtre))
            ->latest()
            ->get();

        return view('livewire.operateur.demandes-operateur', compact('demandes'))->title('Demandes');
    }
}
