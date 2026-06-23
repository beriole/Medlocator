<div>
    <x-page-header title="Opérateurs de santé" subtitle="Validez les comptes opérateurs pour leur donner accès à la gestion." />

    <div class="mb-5 flex flex-wrap gap-2">
        @foreach (['attente' => 'En attente', 'valides' => 'Validés', 'tous' => 'Tous'] as $val => $lib)
            <button wire:click="$set('filtre', '{{ $val }}')"
                    class="rounded-lg px-3 py-1.5 text-sm font-medium transition {{ $filtre === $val ? 'bg-brand-600 text-white' : 'bg-white text-brand-600 ring-1 ring-brand-100 hover:bg-brand-100' }}">{{ $lib }}</button>
        @endforeach
    </div>

    @if ($operateurs->isEmpty())
        <x-empty-state icon="user-check" title="Aucun opérateur" message="Aucun opérateur dans cette catégorie." />
    @else
        <div class="space-y-3">
            @foreach ($operateurs as $op)
                <div wire:key="op-{{ $op->id }}" class="card flex flex-wrap items-center gap-4 p-4">
                    <span class="flex h-12 w-12 items-center justify-center rounded-full bg-brand-100 font-semibold text-brand-600">{{ $op->user?->initiales }}</span>
                    <div class="min-w-0 flex-1">
                        <div class="flex flex-wrap items-center gap-2">
                            <p class="font-semibold text-brand-800">{{ $op->user?->nom_complet }}</p>
                            @if ($op->valide)
                                <x-statut-pill statut="ok" label="Validé" />
                            @else
                                <x-statut-pill statut="warn" label="En attente" />
                            @endif
                        </div>
                        <p class="mt-0.5 text-sm text-brand-500">
                            {{ $op->user?->email }} · {{ $op->etablissement?->nom }}@if ($op->poste) · {{ $op->poste }}@endif
                        </p>
                    </div>
                    @unless ($op->valide)
                        <div class="flex items-center gap-1.5">
                            <button wire:click="valider({{ $op->id }})" class="btn px-3 py-2 text-xs bg-dispo-ok-bg text-dispo-ok hover:bg-green-200"><x-lucide-check class="h-4 w-4" /> Valider</button>
                            <button wire:click="refuser({{ $op->id }})" wire:confirm="Refuser et bloquer ce compte ?" class="btn px-3 py-2 text-xs bg-dispo-full-bg text-dispo-full hover:bg-red-200">Refuser</button>
                        </div>
                    @endunless
                </div>
            @endforeach
        </div>
    @endif
</div>
