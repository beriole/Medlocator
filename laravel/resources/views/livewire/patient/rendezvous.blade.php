<div>
    <x-page-header title="Mes rendez-vous" subtitle="Suivez et gérez vos rendez-vous médicaux." />

    @php
        $statutMeta = [
            'en_attente' => ['En attente', 'warn'],
            'confirme'   => ['Confirmé', 'ok'],
            'effectue'   => ['Effectué', 'ok'],
            'annule'     => ['Annulé', 'full'],
        ];
    @endphp

    {{-- Filtres --}}
    <div class="mb-5 flex flex-wrap gap-2">
        @foreach (['tous' => 'Tous', 'en_attente' => 'En attente', 'confirme' => 'Confirmés', 'effectue' => 'Effectués', 'annule' => 'Annulés'] as $val => $lib)
            <button wire:click="$set('filtre', '{{ $val }}')"
                    class="rounded-lg px-3 py-1.5 text-sm font-medium transition {{ $filtre === $val ? 'bg-brand-600 text-white' : 'bg-white text-brand-600 ring-1 ring-brand-100 hover:bg-brand-100' }}">{{ $lib }}</button>
        @endforeach
    </div>

    @if ($rdvs->isEmpty())
        <x-empty-state icon="calendar-x" title="Aucun rendez-vous" message="Vous n'avez pas de rendez-vous dans cette catégorie.">
            <x-slot:action><a href="{{ route('patient.etablissements') }}" class="btn-primary">Prendre rendez-vous</a></x-slot:action>
        </x-empty-state>
    @else
        <div class="space-y-3">
            @foreach ($rdvs as $rdv)
                @php $m = $statutMeta[$rdv->statut]; @endphp
                <div wire:key="rdv-{{ $rdv->id }}" class="card flex flex-wrap items-center gap-4 p-4">
                    <div class="flex h-14 w-14 shrink-0 flex-col items-center justify-center rounded-xl bg-brand-100 text-brand-700">
                        <span class="font-display text-lg font-bold leading-none">{{ $rdv->date_rdv->format('d') }}</span>
                        <span class="text-xs uppercase">{{ $rdv->date_rdv->translatedFormat('M') }}</span>
                    </div>
                    <div class="min-w-0 flex-1">
                        <div class="flex items-center gap-2">
                            <p class="truncate font-semibold text-brand-800">{{ $rdv->objet }}</p>
                            <x-statut-pill :statut="$m[1]" :label="$m[0]" />
                        </div>
                        <p class="mt-0.5 text-sm text-brand-500">
                            {{ $rdv->date_rdv->translatedFormat('H\hi') }} · {{ $rdv->specialiste->nom_complet }} · {{ $rdv->etablissement->nom }}
                        </p>
                    </div>
                    @if (in_array($rdv->statut, ['en_attente', 'confirme']))
                        <button wire:click="annuler({{ $rdv->id }})"
                                wire:confirm="Confirmer l'annulation de ce rendez-vous ?"
                                class="btn-ghost text-dispo-full hover:bg-dispo-full-bg">Annuler</button>
                    @endif
                </div>
            @endforeach
        </div>
    @endif
</div>
