<?php

namespace App\Console\Commands;

use App\Models\Etablissement;
use App\Models\Service;
use App\Services\DisponibiliteService;
use Illuminate\Console\Command;

class DemoLits extends Command
{
    protected $signature = 'demo:lits {etablissement} {dispo=0}';

    protected $description = 'Démo temps réel : force la disponibilité des services d\'un établissement et diffuse l\'évènement.';

    public function handle(DisponibiliteService $dispo): int
    {
        $etab = Etablissement::findOrFail($this->argument('etablissement'));
        $valeur = (int) $this->argument('dispo');

        foreach (Service::where('etablissement_id', $etab->id)->get() as $service) {
            $dispo->mettreAJour($service, [
                'lits_total' => $service->lits_total,
                'lits_disponibles' => min($valeur, $service->lits_total),
                'lits_occupes' => max($service->lits_total - $valeur, 0),
                'lits_maintenance' => 0,
            ]);
        }

        $this->info("Disponibilité de « {$etab->nom} » mise à {$valeur} et diffusée.");

        return self::SUCCESS;
    }
}
