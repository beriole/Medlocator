<div x-data="{ rdv: @entangle('showRdv'), avis: @entangle('showAvis') }">
    @php $e = $etablissement; @endphp

    <a href="{{ route('patient.etablissements') }}" wire:navigate class="inline-flex items-center gap-1.5 text-sm font-medium text-brand-600 hover:text-brand-700">
        <x-lucide-arrow-left class="h-4 w-4" /> Retour à la recherche
    </a>

    {{-- En-tête --}}
    <div class="mt-4 card overflow-hidden">
        <div class="bg-gradient-to-br from-brand-600 to-accent-700 p-6 text-white">
            <div class="flex flex-wrap items-end justify-between gap-4">
                <div>
                    <span class="pill bg-white/20 capitalize text-white">{{ str_replace('_', ' ', $e->type) }}</span>
                    <h2 class="mt-2 font-display text-2xl font-bold sm:text-3xl">{{ $e->nom }}</h2>
                    <p class="mt-1 flex items-center gap-1.5 text-white/85"><x-lucide-map-pin class="h-4 w-4" /> {{ $e->adresse }}{{ $e->quartier ? ', '.$e->quartier : '' }}</p>
                </div>
                <button @click="rdv = true" class="btn bg-white text-brand-700 hover:bg-brand-50"><x-lucide-calendar-plus class="h-5 w-5" /> Prendre rendez-vous</button>
            </div>
        </div>
        <div class="grid grid-cols-2 divide-x divide-brand-100 sm:grid-cols-4">
            <div class="p-4 text-center"><p class="font-display text-2xl font-bold text-dispo-ok">{{ $e->lits_disponibles }}</p><p class="text-xs text-brand-500">Lits dispo</p></div>
            <div class="p-4 text-center"><p class="font-display text-2xl font-bold text-brand-800">{{ $e->services->count() }}</p><p class="text-xs text-brand-500">Services</p></div>
            <div class="p-4 text-center"><p class="font-display text-2xl font-bold text-brand-800">{{ $e->specialistes->count() }}</p><p class="text-xs text-brand-500">Spécialistes</p></div>
            <div class="p-4 text-center"><p class="font-display text-2xl font-bold text-amber-500">{{ $e->note_moyenne ?? '—' }}</p><p class="text-xs text-brand-500">Note moyenne</p></div>
        </div>
    </div>

    <div class="mt-6 grid gap-6 lg:grid-cols-2">
        {{-- Services --}}
        <div>
            <h3 class="mb-3 font-display text-lg font-semibold text-brand-800">Services & disponibilité</h3>
            <div class="space-y-3">
                @foreach ($e->services as $service)
                    <div class="card p-4">
                        <div class="flex items-start justify-between">
                            <div>
                                <p class="font-semibold text-brand-800">{{ $service->nom }}</p>
                                <p class="text-xs capitalize text-brand-400">{{ str_replace('_', ' ', $service->type_service) }}</p>
                            </div>
                            <x-statut-pill :statut="$service->statut_dispo" />
                        </div>
                        @php $pct = $service->lits_total > 0 ? round($service->lits_occupes / $service->lits_total * 100) : 0; @endphp
                        <div class="mt-3 flex items-center justify-between">
                            <x-lits-badge :disponibles="$service->lits_disponibles" :total="$service->lits_total" />
                            <span class="text-xs text-brand-400">{{ $pct }}% occupé</span>
                        </div>
                        <div class="mt-2 h-1.5 overflow-hidden rounded-full bg-brand-100">
                            <div class="h-full rounded-full bg-brand-500 transition-all" style="width: {{ $pct }}%"></div>
                        </div>
                    </div>
                @endforeach
            </div>
        </div>

        {{-- Spécialistes --}}
        <div>
            <h3 class="mb-3 font-display text-lg font-semibold text-brand-800">Spécialistes</h3>
            <div class="space-y-3">
                @forelse ($e->specialistes as $spe)
                    <div class="card flex items-center gap-3 p-4">
                        <span class="flex h-11 w-11 items-center justify-center rounded-full bg-brand-100 font-semibold text-brand-600">{{ mb_substr($spe->prenom ?? $spe->nom, 0, 1) }}{{ mb_substr($spe->nom, 0, 1) }}</span>
                        <div class="min-w-0 flex-1">
                            <p class="truncate font-semibold text-brand-800">{{ $spe->nom_complet }}</p>
                            <p class="truncate text-sm text-brand-500">{{ $spe->specialite }}</p>
                        </div>
                        <button @click="rdv = true" wire:click="$set('specialiste_id', {{ $spe->id }})" class="btn-ghost px-2.5 py-1.5 text-xs">Réserver</button>
                    </div>
                @empty
                    <p class="text-sm text-brand-400">Aucun spécialiste enregistré.</p>
                @endforelse
            </div>
        </div>
    </div>

    {{-- Avis --}}
    <div class="mt-8">
        <div class="mb-3 flex items-center justify-between">
            <h3 class="font-display text-lg font-semibold text-brand-800">Avis des patients</h3>
            <button @click="avis = true" class="btn-outline"><x-lucide-message-square-plus class="h-4 w-4" /> Laisser un avis</button>
        </div>
        @if ($e->commentaires->isEmpty())
            <x-empty-state icon="message-square" title="Aucun avis" message="Soyez le premier à donner votre avis sur cet établissement." />
        @else
            <div class="grid gap-3 sm:grid-cols-2">
                @foreach ($e->commentaires as $avis)
                    <div class="card p-4">
                        <div class="flex items-center justify-between">
                            <p class="font-semibold text-brand-800">{{ $avis->objet ?? 'Avis patient' }}</p>
                            @if ($avis->note)
                                <div class="flex">@for ($i = 1; $i <= 5; $i++)<x-lucide-star class="h-4 w-4 {{ $i <= $avis->note ? 'fill-amber-400 text-amber-400' : 'text-brand-200' }}" />@endfor</div>
                            @endif
                        </div>
                        <p class="mt-1.5 text-sm text-brand-600">{{ $avis->message }}</p>
                        <p class="mt-2 text-xs text-brand-400">{{ $avis->created_at?->diffForHumans() }}</p>
                    </div>
                @endforeach
            </div>
        @endif
    </div>

    {{-- ───────── Modale RDV ───────── --}}
    <div x-show="rdv" x-cloak class="fixed inset-0 z-50 flex items-center justify-center p-4">
        <div class="absolute inset-0 bg-brand-900/50 backdrop-blur-sm" @click="rdv = false"></div>
        <div x-show="rdv" x-transition class="relative w-full max-w-md rounded-2xl bg-white p-6 shadow-card-hover">
            <div class="mb-4 flex items-center justify-between">
                <h3 class="font-display text-xl font-bold text-brand-800">Prendre rendez-vous</h3>
                <button @click="rdv = false" class="rounded-lg p-1.5 text-brand-400 hover:bg-brand-100"><x-lucide-x class="h-5 w-5" /></button>
            </div>
            <form wire:submit="prendreRdv" class="space-y-4">
                <div>
                    <label class="label">Spécialiste</label>
                    <select wire:model="specialiste_id" class="input">
                        <option value="">— Choisir —</option>
                        @foreach ($e->specialistes as $spe)
                            <option value="{{ $spe->id }}">{{ $spe->nom_complet }} · {{ $spe->specialite }}</option>
                        @endforeach
                    </select>
                    @error('specialiste_id') <p class="mt-1 text-xs text-dispo-full">{{ $message }}</p> @enderror
                </div>
                <div>
                    <label class="label">Motif</label>
                    <input wire:model="objet" type="text" class="input" placeholder="Ex. Consultation cardiologie">
                    @error('objet') <p class="mt-1 text-xs text-dispo-full">{{ $message }}</p> @enderror
                </div>
                <div>
                    <label class="label">Date & heure</label>
                    <input wire:model="date_rdv" type="datetime-local" class="input">
                    @error('date_rdv') <p class="mt-1 text-xs text-dispo-full">{{ $message }}</p> @enderror
                </div>
                <div class="flex gap-2 pt-2">
                    <button type="button" @click="rdv = false" class="btn-outline flex-1">Annuler</button>
                    <button type="submit" class="btn-primary flex-1" wire:loading.attr="disabled">
                        <span wire:loading.remove wire:target="prendreRdv">Confirmer</span>
                        <span wire:loading wire:target="prendreRdv">Envoi…</span>
                    </button>
                </div>
            </form>
        </div>
    </div>

    {{-- ───────── Modale Avis ───────── --}}
    <div x-show="avis" x-cloak class="fixed inset-0 z-50 flex items-center justify-center p-4">
        <div class="absolute inset-0 bg-brand-900/50 backdrop-blur-sm" @click="avis = false"></div>
        <div x-show="avis" x-transition class="relative w-full max-w-md rounded-2xl bg-white p-6 shadow-card-hover">
            <div class="mb-4 flex items-center justify-between">
                <h3 class="font-display text-xl font-bold text-brand-800">Votre avis</h3>
                <button @click="avis = false" class="rounded-lg p-1.5 text-brand-400 hover:bg-brand-100"><x-lucide-x class="h-5 w-5" /></button>
            </div>
            <form wire:submit="laisserAvis" class="space-y-4">
                <div>
                    <label class="label">Note</label>
                    <div class="flex gap-1" x-data="{ note: @entangle('note') }">
                        @for ($i = 1; $i <= 5; $i++)
                            <button type="button" @click="note = {{ $i }}" class="p-0.5">
                                <x-lucide-star class="h-7 w-7 transition" ::class="note >= {{ $i }} ? 'fill-amber-400 text-amber-400' : 'text-brand-200'" />
                            </button>
                        @endfor
                    </div>
                </div>
                <div>
                    <label class="label">Objet <span class="text-brand-400">(optionnel)</span></label>
                    <input wire:model="avisObjet" type="text" class="input" placeholder="Ex. Bon accueil">
                </div>
                <div>
                    <label class="label">Message</label>
                    <textarea wire:model="avisMessage" rows="3" class="input" placeholder="Partagez votre expérience…"></textarea>
                    @error('avisMessage') <p class="mt-1 text-xs text-dispo-full">{{ $message }}</p> @enderror
                </div>
                <div class="flex gap-2 pt-2">
                    <button type="button" @click="avis = false" class="btn-outline flex-1">Annuler</button>
                    <button type="submit" class="btn-primary flex-1">Envoyer</button>
                </div>
            </form>
        </div>
    </div>
</div>
