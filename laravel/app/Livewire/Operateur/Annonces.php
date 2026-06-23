<?php

namespace App\Livewire\Operateur;

use App\Models\Annonce;
use App\Models\Paiement;
use App\Services\FapshiService;
use Livewire\Attributes\Layout;
use Livewire\Component;

#[Layout('components.layouts.app')]
class Annonces extends Component
{
    public bool $showForm = false;
    public ?int $editId = null;
    public string $titre = '';
    public string $description = '';
    public string $type_annonce = 'information';

    // Boost
    public bool $showBoost = false;
    public ?int $boostId = null;
    public string $telephone = '';
    public string $medium = 'mtn';
    public int $montantBoost = 2000;

    protected function operateurId(): int
    {
        return auth()->id();
    }

    protected function rules(): array
    {
        return [
            'titre' => 'required|string|max:200',
            'description' => 'required|string|max:2000',
            'type_annonce' => 'required|in:recrutement,information,evenement,urgence',
        ];
    }

    public function nouveau(): void
    {
        $this->reset(['editId', 'titre', 'description']);
        $this->type_annonce = 'information';
        $this->showForm = true;
    }

    public function editer(int $id): void
    {
        $a = Annonce::where('operateur_id', $this->operateurId())->findOrFail($id);
        $this->editId = $a->id;
        $this->titre = $a->titre;
        $this->description = $a->description;
        $this->type_annonce = $a->type_annonce;
        $this->showForm = true;
    }

    public function enregistrer(): void
    {
        $data = $this->validate();

        Annonce::updateOrCreate(
            ['id' => $this->editId, 'operateur_id' => $this->operateurId()],
            $data + ['operateur_id' => $this->operateurId(), 'visible' => true]
        );

        $this->showForm = false;
        $this->dispatch('toast', message: $this->editId ? 'Annonce mise à jour.' : 'Annonce publiée.', type: 'success');
    }

    public function basculerVisibilite(int $id): void
    {
        $a = Annonce::where('operateur_id', $this->operateurId())->findOrFail($id);
        $a->update(['visible' => ! $a->visible]);
        $this->dispatch('toast', message: $a->visible ? 'Annonce visible.' : 'Annonce masquée.', type: 'success');
    }

    public function supprimer(int $id): void
    {
        Annonce::where('operateur_id', $this->operateurId())->findOrFail($id)->delete();
        $this->dispatch('toast', message: 'Annonce supprimée.', type: 'success');
    }

    public function ouvrirBoost(int $id): void
    {
        $this->boostId = $id;
        $this->telephone = '';
        $this->showBoost = true;
    }

    public function payerBoost(FapshiService $fapshi): void
    {
        $this->validate([
            'telephone' => 'required|regex:/^6[0-9]{8}$/',
            'medium' => 'required|in:mtn,orange',
            'boostId' => 'required',
        ], ['telephone.regex' => 'Numéro camerounais invalide (format 6XXXXXXXX).']);

        $annonce = Annonce::where('operateur_id', $this->operateurId())->findOrFail($this->boostId);

        $resultat = $fapshi->directPay($this->montantBoost, $this->telephone, $this->medium, [
            'externalId' => 'boost-annonce-'.$annonce->id,
            'message' => 'Boost annonce MedLocator',
            'email' => auth()->user()->email,
            'name' => auth()->user()->nom_complet,
        ]);

        $statut = $fapshi->paymentStatus($resultat['transId']);
        $valide = ($statut['status'] ?? '') === 'SUCCESSFUL';

        Paiement::create([
            'user_id' => auth()->id(),
            'objet_type' => 'boost_annonce',
            'objet_id' => $annonce->id,
            'montant' => $this->montantBoost,
            'devise' => 'XAF',
            'moyen_paiement' => $this->medium === 'orange' ? 'orange_money' : 'mtn_momo',
            'statut' => $valide ? 'valide' : 'echoue',
            'reference' => $resultat['transId'],
        ]);

        if ($valide) {
            $annonce->update([
                'is_boostee' => true,
                'boost_expire' => now()->addDays(7),
            ]);
            $this->showBoost = false;
            $this->dispatch('toast', message: 'Annonce boostée pour 7 jours !', type: 'success');
        } else {
            $this->dispatch('toast', message: 'Le paiement a échoué. Réessayez.', type: 'error');
        }
    }

    public function render()
    {
        $annonces = Annonce::where('operateur_id', $this->operateurId())->latest()->get();

        return view('livewire.operateur.annonces', compact('annonces'))->title('Annonces');
    }
}
