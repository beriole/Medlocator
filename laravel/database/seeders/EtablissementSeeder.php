<?php

namespace Database\Seeders;

use App\Models\Etablissement;
use App\Models\Service;
use App\Models\Specialiste;
use Illuminate\Database\Seeder;
use Illuminate\Support\Carbon;

class EtablissementSeeder extends Seeder
{
    public function run(): void
    {
        if (Etablissement::count() > 0) {
            return;
        }

        $hopitaux = [
            [
                'nom' => 'Hôpital Central de Yaoundé', 'type' => 'hopital',
                'adresse' => "Rue de l'Hôpital, Centre-ville", 'quartier' => 'Centre',
                'telephone' => '+237222231010', 'latitude' => 3.86670000, 'longitude' => 11.51670000,
                'description' => "Établissement public de référence au cœur de Yaoundé.",
                'services' => [
                    ['nom' => 'Urgences', 'type_service' => 'urgences', 'lits_total' => 30, 'lits_disponibles' => 8, 'lits_occupes' => 20, 'lits_maintenance' => 2],
                    ['nom' => 'Réanimation', 'type_service' => 'reanimation', 'lits_total' => 12, 'lits_disponibles' => 2, 'lits_occupes' => 10, 'lits_maintenance' => 0, 'statut_service' => 'surcharge'],
                    ['nom' => 'Chirurgie', 'type_service' => 'chirurgie', 'lits_total' => 25, 'lits_disponibles' => 6, 'lits_occupes' => 18, 'lits_maintenance' => 1],
                ],
                'specialistes' => [
                    ['nom' => 'Mbarga', 'prenom' => 'Jean', 'specialite' => 'Cardiologie'],
                    ['nom' => 'Nkolo', 'prenom' => 'Amina', 'specialite' => 'Chirurgie générale'],
                ],
            ],
            [
                'nom' => 'Hôpital Général de Yaoundé', 'type' => 'hopital',
                'adresse' => 'Ngousso', 'quartier' => 'Ngousso',
                'telephone' => '+237222315050', 'latitude' => 3.89700000, 'longitude' => 11.54100000,
                'description' => "Grand hôpital général, plateau technique moderne.",
                'services' => [
                    ['nom' => 'Urgences', 'type_service' => 'urgences', 'lits_total' => 40, 'lits_disponibles' => 12, 'lits_occupes' => 26, 'lits_maintenance' => 2],
                    ['nom' => 'Pédiatrie', 'type_service' => 'pediatrie', 'lits_total' => 20, 'lits_disponibles' => 5, 'lits_occupes' => 15, 'lits_maintenance' => 0],
                    ['nom' => 'Médecine générale', 'type_service' => 'medecine_generale', 'lits_total' => 35, 'lits_disponibles' => 10, 'lits_occupes' => 24, 'lits_maintenance' => 1],
                ],
                'specialistes' => [
                    ['nom' => 'Eko', 'prenom' => 'Paul', 'specialite' => 'Pédiatrie'],
                    ['nom' => 'Fouda', 'prenom' => 'Clarisse', 'specialite' => 'Neurologie'],
                ],
            ],
            [
                'nom' => 'CHU de Yaoundé', 'type' => 'hopital',
                'adresse' => 'Melen', 'quartier' => 'Melen',
                'telephone' => '+237222314040', 'latitude' => 3.84800000, 'longitude' => 11.49000000,
                'description' => "Centre Hospitalier Universitaire, soins spécialisés et formation.",
                'services' => [
                    ['nom' => 'Réanimation', 'type_service' => 'reanimation', 'lits_total' => 15, 'lits_disponibles' => 3, 'lits_occupes' => 12, 'lits_maintenance' => 0],
                    ['nom' => 'Maternité', 'type_service' => 'maternite', 'lits_total' => 28, 'lits_disponibles' => 9, 'lits_occupes' => 18, 'lits_maintenance' => 1],
                ],
                'specialistes' => [
                    ['nom' => 'Atangana', 'prenom' => 'Marie', 'specialite' => 'Gynécologie-Obstétrique'],
                ],
            ],
            [
                'nom' => 'Hôpital de District de Biyem-Assi', 'type' => 'centre_sante',
                'adresse' => 'Biyem-Assi', 'quartier' => 'Biyem-Assi',
                'telephone' => '+237233420202', 'latitude' => 3.83300000, 'longitude' => 11.48300000,
                'description' => "Hôpital de district, proximité et soins essentiels.",
                'services' => [
                    ['nom' => 'Urgences', 'type_service' => 'urgences', 'lits_total' => 15, 'lits_disponibles' => 4, 'lits_occupes' => 10, 'lits_maintenance' => 1],
                    ['nom' => 'Médecine générale', 'type_service' => 'medecine_generale', 'lits_total' => 20, 'lits_disponibles' => 7, 'lits_occupes' => 13, 'lits_maintenance' => 0],
                ],
                'specialistes' => [
                    ['nom' => 'Bella', 'prenom' => 'Serge', 'specialite' => 'Médecine générale'],
                ],
            ],
            [
                'nom' => 'Clinique de l’Aéroport', 'type' => 'clinique',
                'adresse' => 'Nsimalen', 'quartier' => 'Nsimalen',
                'telephone' => '+237233010101', 'latitude' => 3.72280000, 'longitude' => 11.55330000,
                'description' => "Clinique privée, prise en charge rapide et confort.",
                'services' => [
                    ['nom' => 'Urgences', 'type_service' => 'urgences', 'lits_total' => 10, 'lits_disponibles' => 0, 'lits_occupes' => 10, 'lits_maintenance' => 0, 'statut_service' => 'ferme'],
                    ['nom' => 'Chirurgie', 'type_service' => 'chirurgie', 'lits_total' => 12, 'lits_disponibles' => 4, 'lits_occupes' => 8, 'lits_maintenance' => 0],
                ],
                'specialistes' => [
                    ['nom' => 'Ndi', 'prenom' => 'Estelle', 'specialite' => 'Anesthésie-Réanimation'],
                ],
            ],
            [
                'nom' => 'Centre des Urgences de Yaoundé (CURY)', 'type' => 'urgences',
                'adresse' => 'Messa', 'quartier' => 'Messa',
                'telephone' => '+237222220000', 'latitude' => 3.86120000, 'longitude' => 11.50360000,
                'description' => "Plateau d'urgences vitales ouvert 24h/24.",
                'services' => [
                    ['nom' => 'Urgences vitales', 'type_service' => 'urgences', 'lits_total' => 24, 'lits_disponibles' => 11, 'lits_occupes' => 12, 'lits_maintenance' => 1],
                    ['nom' => 'Réanimation', 'type_service' => 'reanimation', 'lits_total' => 10, 'lits_disponibles' => 4, 'lits_occupes' => 6, 'lits_maintenance' => 0],
                ],
                'specialistes' => [
                    ['nom' => 'Tchoua', 'prenom' => 'Bertrand', 'specialite' => 'Médecine d’urgence'],
                ],
            ],
        ];

        foreach ($hopitaux as $h) {
            $services = $h['services'];
            $specialistes = $h['specialistes'];
            unset($h['services'], $h['specialistes']);

            $etab = Etablissement::create($h + ['etat' => 'actif']);

            foreach ($services as $s) {
                Service::create($s + [
                    'etablissement_id' => $etab->id,
                    'derniere_maj' => Carbon::now(),
                ]);
            }

            foreach ($specialistes as $sp) {
                Specialiste::create($sp + [
                    'etablissement_id' => $etab->id,
                    'statut' => 'disponible',
                    'jours_consultation' => ['lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi'],
                ]);
            }
        }
    }
}
