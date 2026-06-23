<?php

namespace App\Livewire\Admin;

use App\Models\OperateurSante;
use App\Services\NotificationService;
use Livewire\Attributes\Layout;
use Livewire\Component;

#[Layout('components.layouts.app')]
class Operateurs extends Component
{
    public string $filtre = 'attente';

    public function valider(int $id, NotificationService $notifications): void
    {
        $operateur = OperateurSante::with('user')->findOrFail($id);
        $operateur->update(['valide' => true, 'date_validation' => now()]);
        $operateur->user->update(['etat' => 'actif']);

        $notifications->envoyer(
            $operateur->id,
            'compte',
            'Votre compte opérateur a été validé. Vous pouvez maintenant vous connecter.',
        );

        $this->dispatch('toast', message: 'Opérateur validé.', type: 'success');
    }

    public function refuser(int $id): void
    {
        $operateur = OperateurSante::with('user')->findOrFail($id);
        $operateur->user->update(['etat' => 'bloque']);
        $this->dispatch('toast', message: 'Opérateur refusé / bloqué.', type: 'success');
    }

    public function render()
    {
        $operateurs = OperateurSante::with(['user', 'etablissement'])
            ->when($this->filtre === 'attente', fn ($q) => $q->where('valide', false))
            ->when($this->filtre === 'valides', fn ($q) => $q->where('valide', true))
            ->get();

        return view('livewire.admin.operateurs', compact('operateurs'))->title('Opérateurs');
    }
}
