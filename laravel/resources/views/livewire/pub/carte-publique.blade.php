<div class="mx-auto max-w-7xl px-4 py-10 sm:px-6">
    <div class="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
            <h1 class="font-display text-3xl font-bold text-brand-800">Carte des hôpitaux</h1>
            <p class="mt-1 text-brand-600">{{ $etablissements->count() }} établissement(s) à Yaoundé · disponibilité en temps réel.</p>
        </div>
        <div class="flex flex-wrap items-center gap-2">
            @foreach (['' => 'Tous', 'hopital' => 'Hôpitaux', 'clinique' => 'Cliniques', 'centre_sante' => 'Centres', 'urgences' => 'Urgences'] as $val => $lib)
                <a href="{{ route('carte.publique', array_filter(['type' => $val])) }}"
                   class="rounded-lg px-3 py-1.5 text-sm font-medium transition {{ $type === $val ? 'bg-brand-600 text-white' : 'bg-white text-brand-600 ring-1 ring-brand-100 hover:bg-brand-100' }}">{{ $lib }}</a>
            @endforeach
        </div>
    </div>

    <div class="grid gap-6 lg:grid-cols-[1fr_360px]">
        <div wire:key="map-{{ $type }}">
            <x-hospital-map :etablissements="$etablissements" />
        </div>

        <div class="space-y-3 lg:max-h-[70vh] lg:overflow-y-auto lg:pr-1">
            @forelse ($etablissements->sortByDesc->lits_disponibles as $etab)
                <a href="{{ route('etablissement.public', $etab) }}" class="card block p-4 transition hover:-translate-y-0.5 hover:shadow-card-hover">
                    <div class="flex items-start justify-between gap-3">
                        <div class="min-w-0">
                            <p class="truncate font-semibold text-brand-800">{{ $etab->nom }}</p>
                            <p class="flex items-center gap-1 text-sm text-brand-500">
                                <x-lucide-map-pin class="h-3.5 w-3.5" /> {{ $etab->quartier ?? $etab->adresse }}
                            </p>
                        </div>
                        <x-statut-pill :statut="$etab->statut_dispo" />
                    </div>
                    <div class="mt-3 flex items-center justify-between border-t border-brand-50 pt-3">
                        <x-lits-badge :disponibles="$etab->lits_disponibles" :total="$etab->lits_total" />
                        <span class="text-xs font-medium text-brand-400">{{ $etab->services->count() }} service(s)</span>
                    </div>
                </a>
            @empty
                <x-empty-state icon="map-pin-off" title="Aucun établissement" message="Aucun établissement ne correspond à ce filtre." />
            @endforelse
        </div>
    </div>
</div>
