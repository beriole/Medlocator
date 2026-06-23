<div x-data="{ form: @entangle('showForm') }">
    <x-page-header title="Établissements" subtitle="Créez et gérez les hôpitaux, cliniques et centres de santé.">
        <x-slot:actions>
            <button wire:click="nouveau" @click="form = true" class="btn-primary"><x-lucide-plus class="h-5 w-5" /> Nouvel établissement</button>
        </x-slot:actions>
    </x-page-header>

    <div class="card mb-5 p-3">
        <div class="relative">
            <x-lucide-search class="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-brand-400" />
            <input wire:model.live.debounce.300ms="search" type="search" placeholder="Rechercher un établissement…" class="input pl-9">
        </div>
    </div>

    <div class="card overflow-hidden">
        <div class="overflow-x-auto">
            <table class="w-full text-sm">
                <thead>
                    <tr class="border-b border-brand-100 text-left text-xs uppercase tracking-wider text-brand-400">
                        <th class="px-4 py-3 font-semibold">Établissement</th>
                        <th class="px-4 py-3 font-semibold">Type</th>
                        <th class="px-4 py-3 font-semibold">Quartier</th>
                        <th class="px-4 py-3 text-center font-semibold">Services</th>
                        <th class="px-4 py-3 font-semibold">État</th>
                        <th class="px-4 py-3 text-right font-semibold">Actions</th>
                    </tr>
                </thead>
                <tbody class="divide-y divide-brand-50">
                    @foreach ($etablissements as $e)
                        <tr wire:key="etab-{{ $e->id }}" class="hover:bg-brand-50/50">
                            <td class="px-4 py-3 font-medium text-brand-800">{{ $e->nom }}</td>
                            <td class="px-4 py-3 capitalize text-brand-600">{{ str_replace('_', ' ', $e->type) }}</td>
                            <td class="px-4 py-3 text-brand-600">{{ $e->quartier ?? '—' }}</td>
                            <td class="px-4 py-3 text-center tabular-nums text-brand-700">{{ $e->services_count }}</td>
                            <td class="px-4 py-3">
                                <x-statut-pill :statut="$e->etat === 'actif' ? 'ok' : ($e->etat === 'suspendu' ? 'warn' : 'full')"
                                               :label="ucfirst($e->etat)" />
                            </td>
                            <td class="px-4 py-3">
                                <div class="flex items-center justify-end gap-1">
                                    <a href="{{ route('etablissement.public', $e) }}" target="_blank" class="rounded-lg p-2 text-brand-500 hover:bg-brand-100"><x-lucide-external-link class="h-4 w-4" /></a>
                                    <button wire:click="editer({{ $e->id }})" @click="form = true" class="rounded-lg p-2 text-brand-500 hover:bg-brand-100"><x-lucide-pencil class="h-4 w-4" /></button>
                                    <button wire:click="supprimer({{ $e->id }})" wire:confirm="Supprimer {{ $e->nom }} et tous ses services ?" class="rounded-lg p-2 text-dispo-full hover:bg-dispo-full-bg"><x-lucide-trash-2 class="h-4 w-4" /></button>
                                </div>
                            </td>
                        </tr>
                    @endforeach
                </tbody>
            </table>
        </div>
    </div>
    <div class="mt-6">{{ $etablissements->links() }}</div>

    {{-- Modale --}}
    <div x-show="form" x-cloak class="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto p-4">
        <div class="absolute inset-0 bg-brand-900/50 backdrop-blur-sm" @click="form = false"></div>
        <div x-show="form" x-transition class="relative my-8 w-full max-w-2xl rounded-2xl bg-white p-6 shadow-card-hover">
            <div class="mb-4 flex items-center justify-between">
                <h3 class="font-display text-xl font-bold text-brand-800">{{ $editId ? 'Modifier' : 'Nouvel' }} établissement</h3>
                <button @click="form = false" class="rounded-lg p-1.5 text-brand-400 hover:bg-brand-100"><x-lucide-x class="h-5 w-5" /></button>
            </div>
            <form wire:submit="enregistrer" class="grid gap-4 sm:grid-cols-2">
                <div class="sm:col-span-2"><label class="label">Nom</label><input wire:model="nom" type="text" class="input">@error('nom')<p class="mt-1 text-xs text-dispo-full">{{ $message }}</p>@enderror</div>
                <div>
                    <label class="label">Type</label>
                    <select wire:model="type" class="input">
                        <option value="hopital">Hôpital</option>
                        <option value="clinique">Clinique</option>
                        <option value="centre_sante">Centre de santé</option>
                        <option value="urgences">Urgences</option>
                    </select>
                </div>
                <div>
                    <label class="label">État</label>
                    <select wire:model="etat" class="input">
                        <option value="actif">Actif</option>
                        <option value="suspendu">Suspendu</option>
                        <option value="ferme">Fermé</option>
                    </select>
                </div>
                <div class="sm:col-span-2"><label class="label">Adresse</label><input wire:model="adresse" type="text" class="input">@error('adresse')<p class="mt-1 text-xs text-dispo-full">{{ $message }}</p>@enderror</div>
                <div><label class="label">Quartier</label><input wire:model="quartier" type="text" class="input"></div>
                <div><label class="label">Téléphone</label><input wire:model="telephone" type="tel" class="input"></div>
                <div><label class="label">Latitude</label><input wire:model="latitude" type="number" step="0.0000001" class="input">@error('latitude')<p class="mt-1 text-xs text-dispo-full">{{ $message }}</p>@enderror</div>
                <div><label class="label">Longitude</label><input wire:model="longitude" type="number" step="0.0000001" class="input">@error('longitude')<p class="mt-1 text-xs text-dispo-full">{{ $message }}</p>@enderror</div>
                <div class="sm:col-span-2"><label class="label">E-mail</label><input wire:model="email" type="email" class="input"></div>
                <div class="sm:col-span-2"><label class="label">Description</label><textarea wire:model="description" rows="2" class="input"></textarea></div>
                <div class="flex gap-2 pt-2 sm:col-span-2">
                    <button type="button" @click="form = false" class="btn-outline flex-1">Annuler</button>
                    <button type="submit" class="btn-primary flex-1">Enregistrer</button>
                </div>
            </form>
        </div>
    </div>
</div>
