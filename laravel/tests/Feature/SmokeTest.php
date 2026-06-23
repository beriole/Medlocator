<?php

use App\Models\User;
use Database\Seeders\ComptesSeeder;
use Database\Seeders\EtablissementSeeder;

use function Pest\Laravel\actingAs;
use function Pest\Laravel\get;

beforeEach(function () {
    $this->seed([EtablissementSeeder::class, ComptesSeeder::class]);
});

it('affiche les pages publiques', function (string $url) {
    get($url)->assertOk();
})->with(['/', '/carte', '/annonces', '/login', '/register']);

it('affiche la fiche établissement publique', function () {
    $etab = \App\Models\Etablissement::query()->first();
    get('/etablissement/'.$etab->id)->assertOk();
});

it('redirige le dashboard selon le rôle', function (string $email, string $route) {
    $user = User::where('email', $email)->first();
    actingAs($user)->get('/dashboard')->assertRedirect(route($route));
})->with([
    ['admin@medlocator.cm', 'admin.dashboard'],
    ['patient@medlocator.cm', 'patient.dashboard'],
    ['operateur@medlocator.cm', 'operateur.dashboard'],
]);

it('rend les espaces patient', function (string $route) {
    $user = User::where('email', 'patient@medlocator.cm')->first();
    actingAs($user)->get(route($route))->assertOk();
})->with(['patient.dashboard', 'patient.etablissements', 'patient.carte', 'patient.rendezvous', 'patient.demandes']);

it('rend les espaces opérateur', function (string $route) {
    $user = User::where('email', 'operateur@medlocator.cm')->first();
    actingAs($user)->get(route($route))->assertOk();
})->with(['operateur.dashboard', 'operateur.lits', 'operateur.specialistes', 'operateur.demandes', 'operateur.annonces', 'operateur.paiements']);

it('rend les espaces admin', function (string $route) {
    $user = User::where('email', 'admin@medlocator.cm')->first();
    actingAs($user)->get(route($route))->assertOk();
})->with(['admin.dashboard', 'admin.etablissements', 'admin.operateurs', 'admin.utilisateurs', 'admin.avis', 'admin.paiements']);

it('empêche un patient d\'accéder à l\'espace admin', function () {
    $user = User::where('email', 'patient@medlocator.cm')->first();
    actingAs($user)->get(route('admin.dashboard'))->assertForbidden();
});

it('bloque la connexion d\'un compte non actif', function () {
    $user = User::where('email', 'patient@medlocator.cm')->first();
    $user->update(['etat' => 'bloque']);

    $this->post('/login', ['email' => $user->email, 'password' => 'Patient@123'])
        ->assertSessionHasErrors('email');

    $this->assertGuest();
});
