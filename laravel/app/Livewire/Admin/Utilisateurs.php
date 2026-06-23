<?php

namespace App\Livewire\Admin;

use App\Models\User;
use Livewire\Attributes\Layout;
use Livewire\Component;
use Livewire\WithPagination;

#[Layout('components.layouts.app')]
class Utilisateurs extends Component
{
    use WithPagination;

    public string $search = '';
    public string $role = '';

    public function updating($name): void
    {
        if (in_array($name, ['search', 'role'])) {
            $this->resetPage();
        }
    }

    public function basculerBlocage(int $id): void
    {
        $user = User::findOrFail($id);

        if ($user->id === auth()->id()) {
            $this->dispatch('toast', message: 'Vous ne pouvez pas vous bloquer vous-même.', type: 'error');
            return;
        }

        $user->update(['etat' => $user->etat === 'bloque' ? 'actif' : 'bloque']);
        $this->dispatch('toast', message: $user->etat === 'bloque' ? 'Utilisateur bloqué.' : 'Utilisateur débloqué.', type: 'success');
    }

    public function render()
    {
        $utilisateurs = User::when($this->search, fn ($q) => $q->where(fn ($w) => $w
                ->where('nom', 'like', "%{$this->search}%")
                ->orWhere('prenom', 'like', "%{$this->search}%")
                ->orWhere('email', 'like', "%{$this->search}%")))
            ->when($this->role, fn ($q) => $q->where('role', $this->role))
            ->latest()
            ->paginate(12);

        return view('livewire.admin.utilisateurs', compact('utilisateurs'))->title('Utilisateurs');
    }
}
