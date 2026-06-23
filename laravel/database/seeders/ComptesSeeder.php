<?php

namespace Database\Seeders;

use App\Models\Administrateur;
use App\Models\Annonce;
use App\Models\Commentaire;
use App\Models\Etablissement;
use App\Models\OperateurSante;
use App\Models\Patient;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class ComptesSeeder extends Seeder
{
    public function run(): void
    {
        // ── Administrateur ──────────────────────────────
        $admin = User::firstOrCreate(
            ['email' => 'admin@medlocator.cm'],
            [
                'nom' => 'Administrateur', 'prenom' => 'MedLocator',
                'password' => Hash::make('Admin@123'),
                'role' => 'admin', 'etat' => 'actif',
                'telephone' => '+237600000000', 'email_verified_at' => now(),
            ]
        );
        Administrateur::firstOrCreate(['id' => $admin->id], ['niveau_acces' => 3]);

        // ── Patient démo ────────────────────────────────
        $patientUser = User::firstOrCreate(
            ['email' => 'patient@medlocator.cm'],
            [
                'nom' => 'Ngono', 'prenom' => 'Sandra',
                'password' => Hash::make('Patient@123'),
                'role' => 'patient', 'etat' => 'actif',
                'telephone' => '+237650000001', 'email_verified_at' => now(),
            ]
        );
        Patient::firstOrCreate(['id' => $patientUser->id], [
            'groupe_sanguin' => 'O+', 'quartier' => 'Bastos', 'adresse' => 'Bastos, Yaoundé',
        ]);

        // ── Opérateur démo (validé) sur l'Hôpital Central ──
        $etab = Etablissement::query()->orderBy('id')->first();
        if ($etab) {
            $operateurUser = User::firstOrCreate(
                ['email' => 'operateur@medlocator.cm'],
                [
                    'nom' => 'Owona', 'prenom' => 'Léon',
                    'password' => Hash::make('Operateur@123'),
                    'role' => 'operateur', 'etat' => 'actif',
                    'telephone' => '+237650000002', 'email_verified_at' => now(),
                ]
            );
            $operateur = OperateurSante::firstOrCreate(['id' => $operateurUser->id], [
                'etablissement_id' => $etab->id,
                'poste' => 'Responsable admissions',
                'valide' => true,
                'date_validation' => now(),
            ]);

            // Une annonce de démonstration
            Annonce::firstOrCreate(
                ['operateur_id' => $operateur->id, 'titre' => 'Recrutement infirmier(ère) diplômé(e)'],
                [
                    'description' => "L'Hôpital Central recrute du personnel infirmier pour le service des urgences. Candidatures ouvertes.",
                    'type_annonce' => 'recrutement', 'visible' => true,
                ]
            );

            // Un avis visible
            Commentaire::firstOrCreate(
                ['patient_id' => $patientUser->id, 'etablissement_id' => $etab->id, 'objet' => 'Très bon accueil'],
                ['note' => 5, 'message' => "Personnel attentionné et prise en charge rapide aux urgences.", 'visible' => true]
            );
        }
    }
}
