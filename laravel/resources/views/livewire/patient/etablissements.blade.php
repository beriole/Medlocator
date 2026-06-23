<div>
    <x-page-header title="Rechercher un établissement" subtitle="Filtrez par service, type ou quartier — disponibilité en temps réel." />

    {{-- Filtres --}}
    <div class="card mb-6 p-4">
        <div class="grid gap-3 md:grid-cols-4">
            <div class="relative md:col-span-2">
                <x-lucide-search class="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-brand-400" />
                <input wire:model.live.debounce.300ms="search" type="search" placeholder="Nom, quartier, adresse…" class="input pl-9">
            </div>
            <select wire:model.live="type" class="input">
                <option value="">Tous les types</option>
                <option value="hopital">Hôpital</option>
                <option value="clinique">Clinique</option>
                <option value="centre_sante">Centre de santé</option>
                <option value="urgences">Urgences</option>
            </select>
            <select wire:model.live="service" class="input">
                <option value="">Tous les services</option>
                <option value="urgences">Urgences</option>
                <option value="reanimation">Réanimation</option>
                <option value="chirurgie">Chirurgie</option>
                <option value="pediatrie">Pédiatrie</option>
                <option value="maternite">Maternité</option>
                <option value="medecine_generale">Médecine générale</option>
            </select>
        </div>
        <div class="mt-3 flex items-center justify-between">
            <label class="inline-flex cursor-pointer items-center gap-2 text-sm text-brand-600">
                <input wire:model.live="dispoSeulement" type="checkbox" class="rounded border-brand-300 text-brand-600 focus:ring-brand-500">
                Lits disponibles uniquement
            </label>
            <button wire:click="reinitialiser" class="text-sm font-medium text-brand-500 hover:text-brand-700">Réinitialiser</button>
        </div>
    </div>

    {{-- Résultats --}}
    <div wire:loading.class="opacity-50" class="transition">
        @if ($etablissements->isEmpty())
            <x-empty-state icon="search-x" title="Aucun résultat" message="Essayez d'élargir vos critères de recherche." />
        @else
            <div class="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                @foreach ($etablissements as $etab)
                    <a href="{{ route('patient.etablissement', $etab) }}" wire:key="etab-{{ $etab->id }}"
                       class="card animate-fade-up flex flex-col p-5 transition hover:-translate-y-1 hover:shadow-card-hover">
                        <div class="flex items-start justify-between gap-2">
                            <span class="pill bg-brand-100 capitalize text-brand-600">{{ str_replace('_', ' ', $etab->type) }}</span>
                            <x-statut-pill :statut="$etab->statut_dispo" />
                        </div>
                        <h3 class="mt-3 font-display text-lg font-semibold text-brand-800">{{ $etab->nom }}</h3>
                        <p class="flex items-center gap-1 text-sm text-brand-500">
                            <x-lucide-map-pin class="h-3.5 w-3.5" /> {{ $etab->quartier ?? $etab->adresse }}
                        </p>
                        <div class="mt-4 flex items-center justify-between border-t border-brand-50 pt-3">
                            <x-lits-badge :disponibles="$etab->lits_disponibles" :total="$etab->lits_total" />
                            <span class="text-xs font-medium text-brand-400">{{ $etab->services->count() }} service(s)</span>
                        </div>
                    </a>
                @endforeach
            </div>
            <div class="mt-6">{{ $etablissements->links() }}</div>
        @endif
    </div>
</div>
