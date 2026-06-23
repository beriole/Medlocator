<div x-data="{ form: @entangle('showForm') }">
    <x-page-header title="Spécialistes" subtitle="Gérez les médecins et leur disponibilité.">
        <x-slot:actions>
            <button wire:click="nouveau" @click="form = true" class="btn-primary"><x-lucide-plus class="h-5 w-5" /> Ajouter</button>
        </x-slot:actions>
    </x-page-header>

    @php
        $statutMeta = [
            'disponible' => ['Disponible', 'ok'], 'en_consultation' => ['En consultation', 'warn'],
            'indisponible' => ['Indisponible', 'full'], 'conge' => ['En congé', 'full'],
        ];
    @endphp

    @if ($specialistes->isEmpty())
        <x-empty-state icon="stethoscope" title="Aucun spécialiste" message="Ajoutez les médecins de votre établissement." />
    @else
        <div class="grid gap-3 md:grid-cols-2">
            @foreach ($specialistes as $spe)
                @php $sm = $statutMeta[$spe->statut]; @endphp
                <div wire:key="spe-{{ $spe->id }}" class="card flex items-center gap-3 p-4">
                    <span class="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-brand-100 font-semibold text-brand-600">{{ mb_substr($spe->prenom ?? $spe->nom, 0, 1) }}{{ mb_substr($spe->nom, 0, 1) }}</span>
                    <div class="min-w-0 flex-1">
                        <p class="truncate font-semibold text-brand-800">{{ $spe->nom_complet }}</p>
                        <p class="truncate text-sm text-brand-500">{{ $spe->specialite }}</p>
                    </div>
                    <div class="flex items-center gap-1">
                        <select wire:change="changerStatut({{ $spe->id }}, $event.target.value)" class="rounded-lg border-brand-200 py-1.5 pl-2 pr-7 text-xs font-medium text-brand-700 focus:border-brand-500 focus:ring-brand-500">
                            @foreach ($statutMeta as $k => $v)
                                <option value="{{ $k }}" @selected($spe->statut === $k)>{{ $v[0] }}</option>
                            @endforeach
                        </select>
                        <button wire:click="editer({{ $spe->id }})" @click="form = true" class="rounded-lg p-2 text-brand-500 hover:bg-brand-100"><x-lucide-pencil class="h-4 w-4" /></button>
                        <button wire:click="supprimer({{ $spe->id }})" wire:confirm="Retirer ce spécialiste ?" class="rounded-lg p-2 text-dispo-full hover:bg-dispo-full-bg"><x-lucide-trash-2 class="h-4 w-4" /></button>
                    </div>
                </div>
            @endforeach
        </div>
    @endif

    {{-- Modale --}}
    <div x-show="form" x-cloak class="fixed inset-0 z-50 flex items-center justify-center p-4">
        <div class="absolute inset-0 bg-brand-900/50 backdrop-blur-sm" @click="form = false"></div>
        <div x-show="form" x-transition class="relative w-full max-w-md rounded-2xl bg-white p-6 shadow-card-hover">
            <div class="mb-4 flex items-center justify-between">
                <h3 class="font-display text-xl font-bold text-brand-800">{{ $editId ? 'Modifier' : 'Ajouter' }} un spécialiste</h3>
                <button @click="form = false" class="rounded-lg p-1.5 text-brand-400 hover:bg-brand-100"><x-lucide-x class="h-5 w-5" /></button>
            </div>
            <form wire:submit="enregistrer" class="space-y-4">
                <div class="grid grid-cols-2 gap-3">
                    <div><label class="label">Nom</label><input wire:model="nom" type="text" class="input">@error('nom')<p class="mt-1 text-xs text-dispo-full">{{ $message }}</p>@enderror</div>
                    <div><label class="label">Prénom</label><input wire:model="prenom" type="text" class="input"></div>
                </div>
                <div><label class="label">Spécialité</label><input wire:model="specialite" type="text" class="input" placeholder="Ex. Cardiologie">@error('specialite')<p class="mt-1 text-xs text-dispo-full">{{ $message }}</p>@enderror</div>
                <div><label class="label">Téléphone</label><input wire:model="telephone" type="tel" class="input"></div>
                <div>
                    <label class="label">Statut</label>
                    <select wire:model="statut" class="input">
                        <option value="disponible">Disponible</option>
                        <option value="en_consultation">En consultation</option>
                        <option value="indisponible">Indisponible</option>
                        <option value="conge">En congé</option>
                    </select>
                </div>
                <div class="flex gap-2 pt-2">
                    <button type="button" @click="form = false" class="btn-outline flex-1">Annuler</button>
                    <button type="submit" class="btn-primary flex-1">Enregistrer</button>
                </div>
            </form>
        </div>
    </div>
</div>
