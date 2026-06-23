<?php

namespace App\Services;

use App\Events\LitsMisAJour;
use App\Models\DisponibiliteHistorique;
use App\Models\Service;

class DisponibiliteService
{
    /**
     * Met à jour la répartition des lits d'un service, enregistre l'historique,
     * recalcule le statut et diffuse l'évènement temps réel.
     *
     * @param  array{lits_total:int,lits_disponibles:int,lits_occupes:int,lits_maintenance:int,statut_service?:string}  $data
     */
    public function mettreAJour(Service $service, array $data): Service
    {
        $service->fill([
            'lits_total' => $data['lits_total'],
            'lits_disponibles' => $data['lits_disponibles'],
            'lits_occupes' => $data['lits_occupes'],
            'lits_maintenance' => $data['lits_maintenance'],
            'derniere_maj' => now(),
        ]);

        if (isset($data['statut_service'])) {
            $service->statut_service = $data['statut_service'];
        }

        // Plus aucun lit disponible : un service « ouvert » bascule en surcharge.
        if ($service->lits_disponibles <= 0 && $service->statut_service === 'ouvert') {
            $service->statut_service = 'surcharge';
        }

        $service->save();

        DisponibiliteHistorique::create([
            'service_id' => $service->id,
            'lits_disponibles' => $service->lits_disponibles,
            'lits_occupes' => $service->lits_occupes,
            'lits_maintenance' => $service->lits_maintenance,
        ]);

        try {
            broadcast(new LitsMisAJour($service));
        } catch (\Throwable $e) {
            report($e);
        }

        return $service;
    }
}
