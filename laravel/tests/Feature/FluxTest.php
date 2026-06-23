<?php

use App\Livewire\Operateur\Annonces;
use App\Livewire\Operateur\Lits;
use App\Livewire\Patient\EtablissementDetail;
use App\Models\Etablissement;
use App\Models\Service;
use App\Models\Specialiste;
use App\Models\User;
use Database\Seeders\ComptesSeeder;
use Database\Seeders\EtablissementSeeder;
use Livewire\Livewire;

use function Pest\Laravel\actingAs;

beforeEach(function () {
    $this->seed([EtablissementSeeder::class, ComptesSeeder::class]);
    $this->operateur = User::where('email', 'operateur@medlocator.cm')->first();
    $this->patient = User::where('email', 'patient@medlocator.cm')->first();
});

it('met à jour les lits, enregistre l\'historique et recalcule le statut', function () {
    $service = Service::where('etablissement_id', $this->operateur->operateur->etablissement_id)->first();

    actingAs($this->operateur);
    Livewire::test(Lits::class)
        ->call('editer', $service->id)
        ->set('lits_total', 10)
        ->set('lits_disponibles', 0)
        ->set('lits_occupes', 10)
        ->set('lits_maintenance', 0)
        ->set('statut_service', 'ouvert')
        ->call('enregistrer')
        ->assertHasNoErrors();

    $service->refresh();
    expect($service->lits_disponibles)->toBe(0)
        ->and($service->statut_service)->toBe('surcharge'); // 0 lit → surcharge auto

    $this->assertDatabaseHas('disponibilite_historique', ['service_id' => $service->id, 'lits_disponibles' => 0]);
});

it('refuse une répartition de lits incohérente', function () {
    $service = Service::where('etablissement_id', $this->operateur->operateur->etablissement_id)->first();

    actingAs($this->operateur);
    Livewire::test(Lits::class)
        ->call('editer', $service->id)
        ->set('lits_total', 5)
        ->set('lits_disponibles', 4)
        ->set('lits_occupes', 4)
        ->set('lits_maintenance', 0)
        ->call('enregistrer')
        ->assertHasErrors('lits_disponibles');
});

it('permet à un patient de prendre un rendez-vous et crée une notification', function () {
    $etab = Etablissement::has('specialistes')->first();
    $specialiste = Specialiste::where('etablissement_id', $etab->id)->first();

    actingAs($this->patient);
    Livewire::test(EtablissementDetail::class, ['etablissement' => $etab])
        ->set('specialiste_id', $specialiste->id)
        ->set('objet', 'Consultation de contrôle')
        ->set('date_rdv', now()->addDays(3)->format('Y-m-d\TH:i'))
        ->call('prendreRdv')
        ->assertHasNoErrors();

    $this->assertDatabaseHas('rendezvous', [
        'patient_id' => $this->patient->id,
        'specialiste_id' => $specialiste->id,
        'statut' => 'en_attente',
    ]);
    $this->assertDatabaseHas('notifications', ['user_id' => $this->patient->id, 'type' => 'rendezvous']);
});

it('booste une annonce via Fapshi en mode simulation', function () {
    $annonce = \App\Models\Annonce::where('operateur_id', $this->operateur->id)->first();

    actingAs($this->operateur);
    Livewire::test(Annonces::class)
        ->call('ouvrirBoost', $annonce->id)
        ->set('telephone', '650000002')
        ->set('medium', 'mtn')
        ->call('payerBoost')
        ->assertHasNoErrors();

    $annonce->refresh();
    expect($annonce->is_boostee)->toBeTrue()
        ->and($annonce->boost_expire)->not->toBeNull();

    $this->assertDatabaseHas('paiement', [
        'user_id' => $this->operateur->id,
        'objet_type' => 'boost_annonce',
        'statut' => 'valide',
    ]);
});
