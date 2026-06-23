<div x-data="{ create: @entangle('showCreate') }">
    <x-page-header title="Disponibilité des lits" subtitle="Mettez à jour vos lits — les changements sont diffusés en temps réel aux patients.">
        <x-slot:actions>
            <button @click="create = true" class="btn-primary"><x-lucide-plus class="h-5 w-5" /> Nouveau service</button>
        </x-slot:actions>
    </x-page-header>

    @if ($services->isEmpty())
        <x-empty-state icon="layout-grid" title="Aucun service" message="Créez un premier service pour gérer vos lits.">
            <x-slot:action><button @click="create = true" class="btn-primary">Créer un service</button></x-slot:action>
        </x-empty-state>
    @else
        <div class="space-y-3">
            @foreach ($services as $service)
                <div wire:key="svc-{{ $service->id }}" class="card overflow-hidden">
                    @if ($editId === $service->id)
                        {{-- Mode édition --}}
                        <form wire:submit="enregistrer" class="p-5">
                            <div class="mb-4 flex items-center justify-between">
                                <p class="font-display text-lg font-semibold text-brand-800">{{ $service->nom }}</p>
                                <span class="pill bg-accent-100 text-accent-600">Édition</span>
                            </div>
                            <div class="grid gap-4 sm:grid-cols-4">
                                <div><label class="label">Total</label><input wire:model="lits_total" type="number" min="0" class="input"></div>
                                <div><label class="label">Disponibles</label><input wire:model="lits_disponibles" type="number" min="0" class="input"></div>
                                <div><label class="label">Occupés</label><input wire:model="lits_occupes" type="number" min="0" class="input"></div>
                                <div><label class="label">Maintenance</label><input wire:model="lits_maintenance" type="number" min="0" class="input"></div>
                            </div>
                            @error('lits_disponibles') <p class="mt-2 text-xs text-dispo-full">{{ $message }}</p> @enderror
                            <div class="mt-4 flex flex-wrap items-end justify-between gap-3">
                                <div class="w-full sm:w-48">
                                    <label class="label">Statut du service</label>
                                    <select wire:model="statut_service" class="input">
                                        <option value="ouvert">Ouvert</option>
                                        <option value="surcharge">Surchargé</option>
                                        <option value="ferme">Fermé</option>
                                    </select>
                                </div>
                                <div class="flex gap-2">
                                    <button type="button" wire:click="annulerEdition" class="btn-outline">Annuler</button>
                                    <button type="submit" class="btn-primary" wire:loading.attr="disabled">
                                        <x-lucide-check class="h-5 w-5" /> Enregistrer
                                    </button>
                                </div>
                            </div>
                        </form>
                    @else
                        {{-- Mode lecture --}}
                        <div class="flex flex-wrap items-center gap-4 p-5">
                            <div class="min-w-0 flex-1">
                                <div class="flex items-center gap-2">
                                    <p class="font-display text-lg font-semibold text-brand-800">{{ $service->nom }}</p>
                                    <x-statut-pill :statut="$service->statut_dispo" />
                                </div>
                                <p class="text-xs capitalize text-brand-400">{{ str_replace('_', ' ', $service->type_service) }} · maj {{ $service->derniere_maj?->diffForHumans() ?? '—' }}</p>
                            </div>
                            <div class="flex items-center gap-6">
                                <div class="text-center"><p class="font-display text-xl font-bold text-dispo-ok">{{ $service->lits_disponibles }}</p><p class="text-[11px] text-brand-400">Dispo</p></div>
                                <div class="text-center"><p class="font-display text-xl font-bold text-brand-700">{{ $service->lits_occupes }}</p><p class="text-[11px] text-brand-400">Occupés</p></div>
                                <div class="text-center"><p class="font-display text-xl font-bold text-dispo-warn">{{ $service->lits_maintenance }}</p><p class="text-[11px] text-brand-400">Mainten.</p></div>
                                <div class="text-center"><p class="font-display text-xl font-bold text-brand-800">{{ $service->lits_total }}</p><p class="text-[11px] text-brand-400">Total</p></div>
                            </div>
                            <div class="flex items-center gap-1">
                                <button wire:click="editer({{ $service->id }})" class="btn-outline px-3 py-2"><x-lucide-pencil class="h-4 w-4" /> Modifier</button>
                                <button wire:click="supprimer({{ $service->id }})" wire:confirm="Supprimer ce service ?" class="rounded-xl p-2 text-dispo-full hover:bg-dispo-full-bg"><x-lucide-trash-2 class="h-5 w-5" /></button>
                            </div>
                        </div>
                    @endif
                </div>
            @endforeach
        </div>
    @endif

    {{-- Modale création --}}
    <div x-show="create" x-cloak class="fixed inset-0 z-50 flex items-center justify-center p-4">
        <div class="absolute inset-0 bg-brand-900/50 backdrop-blur-sm" @click="create = false"></div>
        <div x-show="create" x-transition class="relative w-full max-w-md rounded-2xl bg-white p-6 shadow-card-hover">
            <div class="mb-4 flex items-center justify-between">
                <h3 class="font-display text-xl font-bold text-brand-800">Nouveau service</h3>
                <button @click="create = false" class="rounded-lg p-1.5 text-brand-400 hover:bg-brand-100"><x-lucide-x class="h-5 w-5" /></button>
            </div>
            <form wire:submit="creerService" class="space-y-4">
                <div>
                    <label class="label">Nom du service</label>
                    <input wire:model="nom" type="text" class="input" placeholder="Ex. Urgences">
                    @error('nom') <p class="mt-1 text-xs text-dispo-full">{{ $message }}</p> @enderror
                </div>
                <div>
                    <label class="label">Type</label>
                    <select wire:model="type_service" class="input">
                        <option value="urgences">Urgences</option>
                        <option value="reanimation">Réanimation</option>
                        <option value="chirurgie">Chirurgie</option>
                        <option value="pediatrie">Pédiatrie</option>
                        <option value="maternite">Maternité</option>
                        <option value="medecine_generale">Médecine générale</option>
                        <option value="autre">Autre</option>
                    </select>
                </div>
                <div class="flex gap-2 pt-2">
                    <button type="button" @click="create = false" class="btn-outline flex-1">Annuler</button>
                    <button type="submit" class="btn-primary flex-1">Créer</button>
                </div>
            </form>
        </div>
    </div>
</div>
