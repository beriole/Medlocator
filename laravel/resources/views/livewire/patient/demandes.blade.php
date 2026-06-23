<div x-data="{ form: @entangle('showForm') }">
    <x-page-header title="Mes demandes" subtitle="Demandes de lit, d'information ou d'urgence auprès des établissements.">
        <x-slot:actions>
            <button @click="form = true" class="btn-primary"><x-lucide-plus class="h-5 w-5" /> Nouvelle demande</button>
        </x-slot:actions>
    </x-page-header>

    @php
        $typeMeta = [
            'lit' => ['Lit', 'bed', 'bg-brand-100 text-brand-600'],
            'rendezvous' => ['Rendez-vous', 'calendar', 'bg-accent-100 text-accent-600'],
            'information' => ['Information', 'info', 'bg-brand-100 text-brand-600'],
            'urgence' => ['Urgence', 'triangle-alert', 'bg-dispo-full-bg text-dispo-full'],
        ];
        $statutMeta = [
            'en_attente' => ['En attente', 'warn'], 'en_cours' => ['En cours', 'warn'],
            'validee' => ['Validée', 'ok'], 'rejetee' => ['Rejetée', 'full'], 'annulee' => ['Annulée', 'full'],
        ];
    @endphp

    @if ($demandes->isEmpty())
        <x-empty-state icon="file-text" title="Aucune demande" message="Vous n'avez pas encore soumis de demande." />
    @else
        <div class="space-y-3">
            @foreach ($demandes as $demande)
                @php $tm = $typeMeta[$demande->type_demande]; $sm = $statutMeta[$demande->statut]; @endphp
                <div wire:key="dem-{{ $demande->id }}" class="card flex flex-wrap items-center gap-4 p-4">
                    <span class="flex h-11 w-11 items-center justify-center rounded-xl {{ $tm[2] }}">
                        <x-dynamic-component :component="'lucide-' . $tm[1]" class="h-5 w-5" />
                    </span>
                    <div class="min-w-0 flex-1">
                        <div class="flex flex-wrap items-center gap-2">
                            <p class="font-semibold text-brand-800">{{ $demande->objet }}</p>
                            <x-statut-pill :statut="$sm[1]" :label="$sm[0]" />
                        </div>
                        <p class="mt-0.5 text-sm text-brand-500">
                            {{ $tm[0] }}@if ($demande->service) · {{ $demande->service->etablissement?->nom }}@endif · {{ $demande->created_at->diffForHumans() }}
                        </p>
                    </div>
                    @if (in_array($demande->statut, ['en_attente', 'en_cours']))
                        <button wire:click="annuler({{ $demande->id }})" wire:confirm="Annuler cette demande ?"
                                class="btn-ghost text-dispo-full hover:bg-dispo-full-bg">Annuler</button>
                    @endif
                </div>
            @endforeach
        </div>
    @endif

    {{-- Modale nouvelle demande --}}
    <div x-show="form" x-cloak class="fixed inset-0 z-50 flex items-center justify-center p-4">
        <div class="absolute inset-0 bg-brand-900/50 backdrop-blur-sm" @click="form = false"></div>
        <div x-show="form" x-transition class="relative w-full max-w-lg rounded-2xl bg-white p-6 shadow-card-hover">
            <div class="mb-4 flex items-center justify-between">
                <h3 class="font-display text-xl font-bold text-brand-800">Nouvelle demande</h3>
                <button @click="form = false" class="rounded-lg p-1.5 text-brand-400 hover:bg-brand-100"><x-lucide-x class="h-5 w-5" /></button>
            </div>
            <form wire:submit="enregistrer" class="space-y-4">
                <div>
                    <label class="label">Type de demande</label>
                    <div class="grid grid-cols-4 gap-2">
                        @foreach ($typeMeta as $k => $tm)
                            <button type="button" wire:click="$set('type_demande', '{{ $k }}')"
                                    class="flex flex-col items-center gap-1 rounded-xl border-2 p-2.5 text-xs font-medium transition {{ $type_demande === $k ? 'border-brand-600 bg-brand-50 text-brand-700' : 'border-brand-100 text-brand-500' }}">
                                <x-dynamic-component :component="'lucide-' . $tm[1]" class="h-5 w-5" />
                                {{ $tm[0] }}
                            </button>
                        @endforeach
                    </div>
                </div>
                <div>
                    <label class="label">Établissement <span class="text-brand-400">(optionnel)</span></label>
                    <select wire:model.live="etablissement_id" class="input">
                        <option value="">— Aucun —</option>
                        @foreach ($etablissements as $etab)
                            <option value="{{ $etab->id }}">{{ $etab->nom }}</option>
                        @endforeach
                    </select>
                </div>
                @if ($this->services->isNotEmpty())
                    <div>
                        <label class="label">Service</label>
                        <select wire:model="service_id" class="input">
                            <option value="">— Aucun —</option>
                            @foreach ($this->services as $service)
                                <option value="{{ $service->id }}">{{ $service->nom }}</option>
                            @endforeach
                        </select>
                    </div>
                @endif
                <div>
                    <label class="label">Objet</label>
                    <input wire:model="objet" type="text" class="input" placeholder="Ex. Demande de lit en réanimation">
                    @error('objet') <p class="mt-1 text-xs text-dispo-full">{{ $message }}</p> @enderror
                </div>
                <div>
                    <label class="label">Description <span class="text-brand-400">(optionnel)</span></label>
                    <textarea wire:model="description" rows="3" class="input" placeholder="Précisez votre demande…"></textarea>
                </div>
                <div class="flex gap-2 pt-2">
                    <button type="button" @click="form = false" class="btn-outline flex-1">Annuler</button>
                    <button type="submit" class="btn-primary flex-1">Envoyer la demande</button>
                </div>
            </form>
        </div>
    </div>
</div>
