<div class="space-y-6">
    <div class="relative overflow-hidden rounded-2xl bg-gradient-to-br from-brand-600 to-accent-700 p-6 text-white">
        <div class="pointer-events-none absolute -right-8 -top-8 h-40 w-40 rounded-full bg-white/10 blur-2xl"></div>
        <p class="text-sm text-white/80">{{ $etablissement?->nom ?? 'Votre établissement' }}</p>
        <h2 class="mt-1 font-display text-2xl font-bold">Gestion de la disponibilité</h2>
        <div class="mt-4 flex flex-wrap gap-2">
            <a href="{{ route('operateur.lits') }}" class="btn bg-white text-brand-700 hover:bg-brand-50"><x-lucide-bed class="h-4 w-4" /> Mettre à jour les lits</a>
            <a href="{{ route('operateur.demandes') }}" class="btn border border-white/40 text-white hover:bg-white/10"><x-lucide-inbox class="h-4 w-4" /> Voir les demandes</a>
        </div>
    </div>

    <div class="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <x-stat-card label="Lits disponibles" :value="$stats['litsDispo']" icon="bed-double" tone="ok" :sub="'sur '.$stats['litsTotal'].' lits'" />
        <x-stat-card label="Services" :value="$stats['services']" icon="layout-grid" tone="brand" />
        <x-stat-card label="Demandes en attente" :value="$stats['demandes']" icon="inbox" tone="warn" />
        <x-stat-card label="Taux d'occupation" :value="($stats['litsTotal'] > 0 ? round(($stats['litsTotal'] - $stats['litsDispo']) / $stats['litsTotal'] * 100) : 0).'%'" icon="activity" tone="accent" />
    </div>

    <div>
        <div class="mb-3 flex items-center justify-between">
            <h3 class="font-display text-lg font-semibold text-brand-800">Disponibilité par service</h3>
            <a href="{{ route('operateur.lits') }}" class="text-sm font-medium text-brand-600 hover:text-brand-700">Gérer</a>
        </div>
        @if ($services->isEmpty())
            <x-empty-state icon="layout-grid" title="Aucun service" message="Aucun service n'est encore configuré pour votre établissement." />
        @else
            <div class="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                @foreach ($services as $service)
                    <div class="card p-4">
                        <div class="flex items-start justify-between">
                            <div>
                                <p class="font-semibold text-brand-800">{{ $service->nom }}</p>
                                <p class="text-xs capitalize text-brand-400">{{ str_replace('_', ' ', $service->type_service) }}</p>
                            </div>
                            <x-statut-pill :statut="$service->statut_dispo" />
                        </div>
                        <div class="mt-3 flex items-center justify-between">
                            <x-lits-badge :disponibles="$service->lits_disponibles" :total="$service->lits_total" />
                        </div>
                    </div>
                @endforeach
            </div>
        @endif
    </div>
</div>
