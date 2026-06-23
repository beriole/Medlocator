<?php

namespace App\Livewire\Admin;

use App\Models\Etablissement;
use Livewire\Attributes\Layout;
use Livewire\Component;
use Livewire\WithPagination;

#[Layout('components.layouts.app')]
class Etablissements extends Component
{
    use WithPagination;

    public string $search = '';

    public bool $showForm = false;
    public ?int $editId = null;
    public string $nom = '';
    public string $type = 'hopital';
    public string $adresse = '';
    public string $quartier = '';
    public string $telephone = '';
    public string $email = '';
    public $latitude = 3.8480;
    public $longitude = 11.5021;
    public string $etat = 'actif';
    public string $description = '';

    protected function rules(): array
    {
        return [
            'nom' => 'required|string|max:150',
            'type' => 'required|in:hopital,clinique,centre_sante,urgences',
            'adresse' => 'required|string|max:255',
            'quartier' => 'nullable|string|max:100',
            'telephone' => 'nullable|string|max:20',
            'email' => 'nullable|email|max:150',
            'latitude' => 'required|numeric|between:-90,90',
            'longitude' => 'required|numeric|between:-180,180',
            'etat' => 'required|in:actif,suspendu,ferme',
            'description' => 'nullable|string|max:1000',
        ];
    }

    public function nouveau(): void
    {
        $this->reset(['editId', 'nom', 'adresse', 'quartier', 'telephone', 'email', 'description']);
        $this->type = 'hopital';
        $this->etat = 'actif';
        $this->latitude = 3.8480;
        $this->longitude = 11.5021;
        $this->showForm = true;
    }

    public function editer(int $id): void
    {
        $e = Etablissement::findOrFail($id);
        $this->editId = $e->id;
        $this->fill($e->only(['nom', 'type', 'adresse', 'quartier', 'telephone', 'email', 'latitude', 'longitude', 'etat', 'description']));
        $this->quartier = $e->quartier ?? '';
        $this->telephone = $e->telephone ?? '';
        $this->email = $e->email ?? '';
        $this->description = $e->description ?? '';
        $this->showForm = true;
    }

    public function enregistrer(): void
    {
        $data = $this->validate();

        Etablissement::updateOrCreate(['id' => $this->editId], $data);

        $this->showForm = false;
        $this->dispatch('toast', message: $this->editId ? 'Établissement mis à jour.' : 'Établissement créé.', type: 'success');
    }

    public function supprimer(int $id): void
    {
        Etablissement::findOrFail($id)->delete();
        $this->dispatch('toast', message: 'Établissement supprimé.', type: 'success');
    }

    public function render()
    {
        $etablissements = Etablissement::withCount(['services', 'specialistes'])
            ->when($this->search, fn ($q) => $q->where('nom', 'like', "%{$this->search}%")->orWhere('quartier', 'like', "%{$this->search}%"))
            ->orderBy('nom')
            ->paginate(10);

        return view('livewire.admin.etablissements', compact('etablissements'))->title('Établissements');
    }
}
