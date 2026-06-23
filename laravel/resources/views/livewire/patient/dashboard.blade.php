<div class="space-y-6">
    {{-- Bienvenue --}}
    <div class="relative overflow-hidden rounded-2xl bg-gradient-to-br from-brand-600 to-accent-700 p-6 text-white">
        <div class="pointer-events-none absolute -right-8 -top-8 h-40 w-40 rounded-full bg-white/10 blur-2xl"></div>
        <p class="text-sm text-white/80">Bonjour {{ auth()->user()->prenom ?: auth()->user()->nom }} 👋</p>
        <h2 class="mt-1 font-display text-2xl font-bold">Trouvez les soins dont vous avez besoin</h2>
        <div class="mt-4 flex flex-wrap gap-2">
            <a href="{{ route('patient.etablissements') }}" class="btn bg-white text-brand-700 hover:bg-brand-50"><x-lucide-search class="h-4 w-4" /> Rechercher</a>
            <a href="{{ route('patient.carte') }}" class="btn border border-white/40 text-white hover:bg-white/10"><x-lucide-map class="h-4 w-4" /> Voir la carte</a>
        </div>
    </div>

    {{-- Stats --}}
    <div class="grid gap-4 sm:grid-cols-3">
        <x-stat-card label="Lits disponibles" :value="$stats['lits']" icon="bed-double" tone="ok" sub="à Yaoundé en ce moment" />
        <x-stat-card label="Établissements" :value="$stats['etablissements']" icon="hospital" tone="brand" />
        <x-stat-card label="Mes rendez-vous" :value="$stats['mesRdv']" icon="calendar-check" tone="accent" sub="à venir" />
    </div>

    <div class="grid gap-6 lg:grid-cols-3">
        {{-- Prochain RDV --}}
        <div class="lg:col-span-1">
            <h3 class="mb-3 font-display text-lg font-semibold text-brand-800">Prochain rendez-vous</h3>
            @if ($prochainRdv)
                <div class="card p-5">
                    <div class="flex items-center gap-2">
                        <x-statut-pill :statut="$prochainRdv->statut === 'confirme' ? 'ok' : 'warn'"
                                       :label="$prochainRdv->statut === 'confirme' ? 'Confirmé' : 'En attente'" />
                    </div>
                    <p class="mt-3 font-display text-xl font-bold text-brand-800">{{ $prochainRdv->date_rdv->translatedFormat('d M Y · H\hi') }}</p>
                    <p class="mt-1 text-sm text-brand-600">{{ $prochainRdv->objet }}</p>
                    <div class="mt-4 space-y-1.5 border-t border-brand-50 pt-3 text-sm text-brand-600">
                        <p class="flex items-center gap-2"><x-lucide-stethoscope class="h-4 w-4 text-brand-400" /> {{ $prochainRdv->specialiste->nom_complet }}</p>
                        <p class="flex items-center gap-2"><x-lucide-hospital class="h-4 w-4 text-brand-400" /> {{ $prochainRdv->etablissement->nom }}</p>
                    </div>
                    <a href="{{ route('patient.rendezvous') }}" class="btn-outline mt-4 w-full">Gérer mes rendez-vous</a>
                </div>
            @else
                <x-empty-state icon="calendar-plus" title="Aucun rendez-vous" message="Vous n'avez pas de rendez-vous à venir.">
                    <x-slot:action>
                        <a href="{{ route('patient.etablissements') }}" class="btn-primary">Prendre rendez-vous</a>
                    </x-slot:action>
                </x-empty-state>
            @endif
        </div>

        {{-- Établissements recommandés --}}
        <div class="lg:col-span-2">
            <div class="mb-3 flex items-center justify-between">
                <h3 class="font-display text-lg font-semibold text-brand-800">Meilleure disponibilité</h3>
                <a href="{{ route('patient.etablissements') }}" class="text-sm font-medium text-brand-600 hover:text-brand-700">Tout voir</a>
            </div>
            <div class="grid gap-3 sm:grid-cols-2">
                @foreach ($topEtablissements as $etab)
                    <a href="{{ route('patient.etablissement', $etab) }}" class="card block p-4 transition hover:-translate-y-0.5 hover:shadow-card-hover">
                        <div class="flex items-start justify-between gap-2">
                            <div class="min-w-0">
                                <p class="truncate font-semibold text-brand-800">{{ $etab->nom }}</p>
                                <p class="text-sm text-brand-500">{{ $etab->quartier }}</p>
                            </div>
                            <x-statut-pill :statut="$etab->statut_dispo" />
                        </div>
                        <div class="mt-3 border-t border-brand-50 pt-3">
                            <x-lits-badge :disponibles="$etab->lits_disponibles" :total="$etab->lits_total" />
                        </div>
                    </a>
                @endforeach
            </div>
        </div>
    </div>
</div>
