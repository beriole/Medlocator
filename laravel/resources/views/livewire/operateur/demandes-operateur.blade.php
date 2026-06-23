<div>
    <x-page-header title="Demandes des patients" subtitle="Traitez les demandes de lit, d'information et d'urgence." />

    @php
        $typeMeta = [
            'lit' => ['Lit', 'bed'], 'rendezvous' => ['Rendez-vous', 'calendar'],
            'information' => ['Information', 'info'], 'urgence' => ['Urgence', 'triangle-alert'],
        ];
        $statutMeta = [
            'en_attente' => ['En attente', 'warn'], 'en_cours' => ['En cours', 'warn'],
            'validee' => ['Validée', 'ok'], 'rejetee' => ['Rejetée', 'full'], 'annulee' => ['Annulée', 'full'],
        ];
    @endphp

    <div class="mb-5 flex flex-wrap gap-2">
        @foreach (['en_attente' => 'En attente', 'en_cours' => 'En cours', 'validee' => 'Validées', 'rejetee' => 'Rejetées', 'tous' => 'Toutes'] as $val => $lib)
            <button wire:click="$set('filtre', '{{ $val }}')"
                    class="rounded-lg px-3 py-1.5 text-sm font-medium transition {{ $filtre === $val ? 'bg-brand-600 text-white' : 'bg-white text-brand-600 ring-1 ring-brand-100 hover:bg-brand-100' }}">{{ $lib }}</button>
        @endforeach
    </div>

    @if ($demandes->isEmpty())
        <x-empty-state icon="inbox" title="Aucune demande" message="Aucune demande dans cette catégorie." />
    @else
        <div class="space-y-3">
            @foreach ($demandes as $demande)
                @php $tm = $typeMeta[$demande->type_demande]; $sm = $statutMeta[$demande->statut]; @endphp
                <div wire:key="dem-{{ $demande->id }}" class="card p-4 {{ $demande->type_demande === 'urgence' ? 'ring-1 ring-dispo-full/30' : '' }}">
                    <div class="flex flex-wrap items-start gap-4">
                        <span class="flex h-11 w-11 items-center justify-center rounded-xl {{ $demande->type_demande === 'urgence' ? 'bg-dispo-full-bg text-dispo-full' : 'bg-brand-100 text-brand-600' }}">
                            <x-dynamic-component :component="'lucide-' . $tm[1]" class="h-5 w-5" />
                        </span>
                        <div class="min-w-0 flex-1">
                            <div class="flex flex-wrap items-center gap-2">
                                <p class="font-semibold text-brand-800">{{ $demande->objet }}</p>
                                <x-statut-pill :statut="$sm[1]" :label="$sm[0]" />
                            </div>
                            <p class="mt-0.5 text-sm text-brand-500">
                                {{ $tm[0] }} · {{ $demande->patient?->user?->nom_complet ?? 'Patient' }}@if ($demande->service) · {{ $demande->service->nom }}@endif · {{ $demande->created_at->diffForHumans() }}
                            </p>
                            @if ($demande->description)
                                <p class="mt-2 text-sm text-brand-600">{{ $demande->description }}</p>
                            @endif
                        </div>
                        @if (in_array($demande->statut, ['en_attente', 'en_cours']))
                            <div class="flex flex-wrap items-center gap-1.5">
                                @if ($demande->statut === 'en_attente')
                                    <button wire:click="traiter({{ $demande->id }}, 'en_cours')" class="btn-ghost px-2.5 py-1.5 text-xs">Prendre en charge</button>
                                @endif
                                <button wire:click="traiter({{ $demande->id }}, 'validee')" class="btn px-2.5 py-1.5 text-xs bg-dispo-ok-bg text-dispo-ok hover:bg-green-200">Valider</button>
                                <button wire:click="traiter({{ $demande->id }}, 'rejetee')" wire:confirm="Rejeter cette demande ?" class="btn px-2.5 py-1.5 text-xs bg-dispo-full-bg text-dispo-full hover:bg-red-200">Rejeter</button>
                            </div>
                        @endif
                    </div>
                </div>
            @endforeach
        </div>
    @endif
</div>
