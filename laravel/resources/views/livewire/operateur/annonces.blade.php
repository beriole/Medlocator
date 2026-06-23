<div x-data="{ form: @entangle('showForm'), boost: @entangle('showBoost') }">
    <x-page-header title="Annonces" subtitle="Publiez vos recrutements, informations et événements. Boostez pour plus de visibilité.">
        <x-slot:actions>
            <button wire:click="nouveau" @click="form = true" class="btn-primary"><x-lucide-plus class="h-5 w-5" /> Nouvelle annonce</button>
        </x-slot:actions>
    </x-page-header>

    @php
        $typeMeta = [
            'recrutement' => ['Recrutement', 'bg-accent-100 text-accent-600'],
            'information' => ['Information', 'bg-brand-100 text-brand-600'],
            'evenement' => ['Événement', 'bg-purple-100 text-purple-600'],
            'urgence' => ['Urgence', 'bg-dispo-full-bg text-dispo-full'],
        ];
    @endphp

    @if ($annonces->isEmpty())
        <x-empty-state icon="megaphone" title="Aucune annonce" message="Publiez votre première annonce." />
    @else
        <div class="grid gap-4 md:grid-cols-2">
            @foreach ($annonces as $annonce)
                @php $m = $typeMeta[$annonce->type_annonce]; @endphp
                <div wire:key="ann-{{ $annonce->id }}" class="card flex flex-col p-5 {{ $annonce->est_boostee ? 'ring-2 ring-amber-300' : '' }}">
                    <div class="flex items-center justify-between gap-2">
                        <span class="pill {{ $m[1] }}">{{ $m[0] }}</span>
                        <div class="flex items-center gap-1.5">
                            @if ($annonce->est_boostee)
                                <span class="pill bg-amber-100 text-amber-600"><x-lucide-sparkles class="h-3.5 w-3.5" /> Boostée</span>
                            @endif
                            @unless ($annonce->visible)
                                <span class="pill bg-brand-100 text-brand-500">Masquée</span>
                            @endunless
                        </div>
                    </div>
                    <h3 class="mt-3 font-display text-lg font-semibold text-brand-800">{{ $annonce->titre }}</h3>
                    <p class="mt-1 flex-1 text-sm text-brand-600 line-clamp-3">{{ $annonce->description }}</p>
                    <div class="mt-4 flex flex-wrap items-center gap-1.5 border-t border-brand-50 pt-3">
                        @unless ($annonce->est_boostee)
                            <button wire:click="ouvrirBoost({{ $annonce->id }})" @click="boost = true" class="btn px-2.5 py-1.5 text-xs bg-amber-100 text-amber-700 hover:bg-amber-200"><x-lucide-rocket class="h-4 w-4" /> Booster</button>
                        @endunless
                        <button wire:click="editer({{ $annonce->id }})" @click="form = true" class="btn-ghost px-2.5 py-1.5 text-xs"><x-lucide-pencil class="h-4 w-4" /> Modifier</button>
                        <button wire:click="basculerVisibilite({{ $annonce->id }})" class="btn-ghost px-2.5 py-1.5 text-xs">{{ $annonce->visible ? 'Masquer' : 'Afficher' }}</button>
                        <button wire:click="supprimer({{ $annonce->id }})" wire:confirm="Supprimer cette annonce ?" class="ml-auto rounded-lg p-2 text-dispo-full hover:bg-dispo-full-bg"><x-lucide-trash-2 class="h-4 w-4" /></button>
                    </div>
                </div>
            @endforeach
        </div>
    @endif

    {{-- Modale annonce --}}
    <div x-show="form" x-cloak class="fixed inset-0 z-50 flex items-center justify-center p-4">
        <div class="absolute inset-0 bg-brand-900/50 backdrop-blur-sm" @click="form = false"></div>
        <div x-show="form" x-transition class="relative w-full max-w-lg rounded-2xl bg-white p-6 shadow-card-hover">
            <div class="mb-4 flex items-center justify-between">
                <h3 class="font-display text-xl font-bold text-brand-800">{{ $editId ? 'Modifier' : 'Nouvelle' }} annonce</h3>
                <button @click="form = false" class="rounded-lg p-1.5 text-brand-400 hover:bg-brand-100"><x-lucide-x class="h-5 w-5" /></button>
            </div>
            <form wire:submit="enregistrer" class="space-y-4">
                <div><label class="label">Titre</label><input wire:model="titre" type="text" class="input">@error('titre')<p class="mt-1 text-xs text-dispo-full">{{ $message }}</p>@enderror</div>
                <div>
                    <label class="label">Type</label>
                    <select wire:model="type_annonce" class="input">
                        <option value="information">Information</option>
                        <option value="recrutement">Recrutement</option>
                        <option value="evenement">Événement</option>
                        <option value="urgence">Urgence</option>
                    </select>
                </div>
                <div><label class="label">Description</label><textarea wire:model="description" rows="4" class="input"></textarea>@error('description')<p class="mt-1 text-xs text-dispo-full">{{ $message }}</p>@enderror</div>
                <div class="flex gap-2 pt-2">
                    <button type="button" @click="form = false" class="btn-outline flex-1">Annuler</button>
                    <button type="submit" class="btn-primary flex-1">Publier</button>
                </div>
            </form>
        </div>
    </div>

    {{-- Modale boost --}}
    <div x-show="boost" x-cloak class="fixed inset-0 z-50 flex items-center justify-center p-4">
        <div class="absolute inset-0 bg-brand-900/50 backdrop-blur-sm" @click="boost = false"></div>
        <div x-show="boost" x-transition class="relative w-full max-w-md rounded-2xl bg-white p-6 shadow-card-hover">
            <div class="mb-1 flex items-center justify-between">
                <h3 class="font-display text-xl font-bold text-brand-800">Booster l'annonce</h3>
                <button @click="boost = false" class="rounded-lg p-1.5 text-brand-400 hover:bg-brand-100"><x-lucide-x class="h-5 w-5" /></button>
            </div>
            <p class="mb-4 text-sm text-brand-500">Mise en avant pendant 7 jours · {{ number_format($montantBoost, 0, ',', ' ') }} XAF via Mobile Money.</p>
            <form wire:submit="payerBoost" class="space-y-4">
                <div>
                    <label class="label">Opérateur mobile</label>
                    <div class="grid grid-cols-2 gap-2">
                        <button type="button" wire:click="$set('medium', 'mtn')" class="rounded-xl border-2 p-3 text-sm font-semibold transition {{ $medium === 'mtn' ? 'border-amber-400 bg-amber-50 text-amber-700' : 'border-brand-100 text-brand-500' }}">MTN MoMo</button>
                        <button type="button" wire:click="$set('medium', 'orange')" class="rounded-xl border-2 p-3 text-sm font-semibold transition {{ $medium === 'orange' ? 'border-orange-400 bg-orange-50 text-orange-700' : 'border-brand-100 text-brand-500' }}">Orange Money</button>
                    </div>
                </div>
                <div>
                    <label class="label">Numéro de téléphone</label>
                    <input wire:model="telephone" type="tel" class="input" placeholder="6XXXXXXXX">
                    @error('telephone')<p class="mt-1 text-xs text-dispo-full">{{ $message }}</p>@enderror
                    <p class="mt-1 text-xs text-brand-400">Vous recevrez une demande de confirmation sur votre téléphone.</p>
                </div>
                <div class="flex gap-2 pt-2">
                    <button type="button" @click="boost = false" class="btn-outline flex-1">Annuler</button>
                    <button type="submit" class="btn-accent flex-1" wire:loading.attr="disabled" wire:target="payerBoost">
                        <span wire:loading.remove wire:target="payerBoost"><x-lucide-rocket class="h-5 w-5" /> Payer & booster</span>
                        <span wire:loading wire:target="payerBoost">Traitement…</span>
                    </button>
                </div>
            </form>
        </div>
    </div>
</div>
