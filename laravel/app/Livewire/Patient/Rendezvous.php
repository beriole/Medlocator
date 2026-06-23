<?php

namespace App\Livewire\Patient;

use App\Models\Rendezvous as RendezvousModel;
use Livewire\Attributes\Layout;
use Livewire\Component;

#[Layout('components.layouts.app')]
class Rendezvous extends Component
{
    public string $filtre = 'tous';

    public function annuler(int $id): void
    {
        $rdv = RendezvousModel::where('patient_id', auth()->id())->findOrFail($id);

        if (in_array($rdv->statut, ['en_attente', 'confirme'])) {
            $rdv->update(['statut' => 'annule']);
            $this->dispatch('toast', message: 'Rendez-vous annulé.', type: 'success');
        }
    }

    public function render()
    {
        $rdvs = RendezvousModel::with(['specialiste', 'etablissement'])
            ->where('patient_id', auth()->id())
            ->when($this->filtre !== 'tous', fn ($q) => $q->where('statut', $this->filtre))
            ->orderByDesc('date_rdv')
            ->get();

        return view('livewire.patient.rendezvous', compact('rdvs'))->title('Mes rendez-vous');
    }
}
