<?php

namespace App\Livewire\Operateur;

use App\Models\Specialiste;
use Livewire\Attributes\Layout;
use Livewire\Component;

#[Layout('components.layouts.app')]
class Specialistes extends Component
{
    public bool $showForm = false;
    public ?int $editId = null;

    public string $nom = '';
    public string $prenom = '';
    public string $specialite = '';
    public string $telephone = '';
    public string $statut = 'disponible';

    protected function etablissementId(): int
    {
        return auth()->user()->operateur->etablissement_id;
    }

    protected function rules(): array
    {
        return [
            'nom' => 'required|string|max:100',
            'prenom' => 'nullable|string|max:100',
            'specialite' => 'required|string|max:120',
            'telephone' => 'nullable|string|max:20',
            'statut' => 'required|in:disponible,indisponible,en_consultation,conge',
        ];
    }

    public function nouveau(): void
    {
        $this->reset(['editId', 'nom', 'prenom', 'specialite', 'telephone']);
        $this->statut = 'disponible';
        $this->showForm = true;
    }

    public function editer(int $id): void
    {
        $s = Specialiste::where('etablissement_id', $this->etablissementId())->findOrFail($id);
        $this->editId = $s->id;
        $this->nom = $s->nom;
        $this->prenom = $s->prenom ?? '';
        $this->specialite = $s->specialite;
        $this->telephone = $s->telephone ?? '';
        $this->statut = $s->statut;
        $this->showForm = true;
    }

    public function enregistrer(): void
    {
        $data = $this->validate();

        Specialiste::updateOrCreate(
            ['id' => $this->editId, 'etablissement_id' => $this->etablissementId()],
            $data + ['etablissement_id' => $this->etablissementId()]
        );

        $this->showForm = false;
        $this->dispatch('toast', message: $this->editId ? 'Spécialiste mis à jour.' : 'Spécialiste ajouté.', type: 'success');
    }

    public function changerStatut(int $id, string $statut): void
    {
        Specialiste::where('etablissement_id', $this->etablissementId())->findOrFail($id)->update(['statut' => $statut]);
        $this->dispatch('toast', message: 'Statut mis à jour.', type: 'success');
    }

    public function supprimer(int $id): void
    {
        Specialiste::where('etablissement_id', $this->etablissementId())->findOrFail($id)->delete();
        $this->dispatch('toast', message: 'Spécialiste retiré.', type: 'success');
    }

    public function render()
    {
        $specialistes = Specialiste::where('etablissement_id', $this->etablissementId())->orderBy('nom')->get();

        return view('livewire.operateur.specialistes', compact('specialistes'))->title('Spécialistes');
    }
}
