<?php

use App\Http\Controllers\ProfileController;
use App\Livewire\Admin;
use App\Livewire\Operateur;
use App\Livewire\Patient;
use App\Livewire\Pub;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Route;

// ───────────────── Public ─────────────────
Route::get('/', Pub\Accueil::class)->name('accueil');
Route::get('/carte', Pub\CartePublique::class)->name('carte.publique');
Route::get('/annonces', Pub\AnnoncesPubliques::class)->name('annonces.publiques');
Route::get('/etablissement/{etablissement}', Pub\EtablissementPublic::class)->name('etablissement.public');

// ───────────────── Redirection selon le rôle ─────────────────
Route::get('/dashboard', function () {
    return redirect()->route(match (Auth::user()->role) {
        'admin' => 'admin.dashboard',
        'operateur' => 'operateur.dashboard',
        default => 'patient.dashboard',
    });
})->middleware(['auth'])->name('dashboard');

// ───────────────── Profil ─────────────────
Route::middleware('auth')->group(function () {
    Route::get('/profile', [ProfileController::class, 'edit'])->name('profile.edit');
    Route::patch('/profile', [ProfileController::class, 'update'])->name('profile.update');
    Route::delete('/profile', [ProfileController::class, 'destroy'])->name('profile.destroy');
});

// ───────────────── Patient ─────────────────
Route::middleware(['auth', 'role:patient'])->prefix('patient')->name('patient.')->group(function () {
    Route::get('/', Patient\Dashboard::class)->name('dashboard');
    Route::get('/recherche', Patient\Etablissements::class)->name('etablissements');
    Route::get('/etablissement/{etablissement}', Patient\EtablissementDetail::class)->name('etablissement');
    Route::get('/carte', Patient\Carte::class)->name('carte');
    Route::get('/rendez-vous', Patient\Rendezvous::class)->name('rendezvous');
    Route::get('/demandes', Patient\Demandes::class)->name('demandes');
});

// ───────────────── Opérateur ─────────────────
Route::middleware(['auth', 'role:operateur'])->prefix('operateur')->name('operateur.')->group(function () {
    Route::get('/', Operateur\Dashboard::class)->name('dashboard');
    Route::get('/lits', Operateur\Lits::class)->name('lits');
    Route::get('/specialistes', Operateur\Specialistes::class)->name('specialistes');
    Route::get('/demandes', Operateur\DemandesOperateur::class)->name('demandes');
    Route::get('/annonces', Operateur\Annonces::class)->name('annonces');
    Route::get('/paiements', Operateur\Paiements::class)->name('paiements');
});

// ───────────────── Admin ─────────────────
Route::middleware(['auth', 'role:admin'])->prefix('admin')->name('admin.')->group(function () {
    Route::get('/', Admin\Dashboard::class)->name('dashboard');
    Route::get('/etablissements', Admin\Etablissements::class)->name('etablissements');
    Route::get('/operateurs', Admin\Operateurs::class)->name('operateurs');
    Route::get('/utilisateurs', Admin\Utilisateurs::class)->name('utilisateurs');
    Route::get('/avis', Admin\Avis::class)->name('avis');
    Route::get('/paiements', Admin\PaiementsAdmin::class)->name('paiements');
});

require __DIR__.'/auth.php';
