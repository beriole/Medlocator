<div>
    <x-page-header title="Modération des avis" subtitle="Approuvez ou rejetez les avis avant publication." />

    <div class="mb-5 flex flex-wrap gap-2">
        @foreach (['attente' => 'À modérer', 'publies' => 'Publiés', 'tous' => 'Tous'] as $val => $lib)
            <button wire:click="$set('filtre', '{{ $val }}')"
                    class="rounded-lg px-3 py-1.5 text-sm font-medium transition {{ $filtre === $val ? 'bg-brand-600 text-white' : 'bg-white text-brand-600 ring-1 ring-brand-100 hover:bg-brand-100' }}">{{ $lib }}</button>
        @endforeach
    </div>

    @if ($avis->isEmpty())
        <x-empty-state icon="message-square" title="Aucun avis" message="Aucun avis dans cette catégorie." />
    @else
        <div class="grid gap-3 md:grid-cols-2">
            @foreach ($avis as $a)
                <div wire:key="avis-{{ $a->id }}" class="card p-4">
                    <div class="flex items-start justify-between gap-2">
                        <div class="min-w-0">
                            <p class="font-semibold text-brand-800">{{ $a->objet ?? 'Avis patient' }}</p>
                            <p class="text-xs text-brand-400">
                                {{ $a->patient?->user?->nom_complet ?? 'Patient' }} · {{ $a->etablissement?->nom ?? $a->specialiste?->nom_complet }} · {{ $a->created_at?->diffForHumans() }}
                            </p>
                        </div>
                        @if ($a->note)
                            <div class="flex shrink-0">@for ($i = 1; $i <= 5; $i++)<x-lucide-star class="h-4 w-4 {{ $i <= $a->note ? 'fill-amber-400 text-amber-400' : 'text-brand-200' }}" />@endfor</div>
                        @endif
                    </div>
                    <p class="mt-2 text-sm text-brand-600">{{ $a->message }}</p>
                    <div class="mt-3 flex items-center gap-1.5 border-t border-brand-50 pt-3">
                        @if ($a->visible)
                            <span class="pill bg-dispo-ok-bg text-dispo-ok"><x-lucide-eye class="h-3.5 w-3.5" /> Publié</span>
                            <button wire:click="masquer({{ $a->id }})" class="btn-ghost ml-auto px-2.5 py-1.5 text-xs">Masquer</button>
                        @else
                            <button wire:click="publier({{ $a->id }})" class="btn px-2.5 py-1.5 text-xs bg-dispo-ok-bg text-dispo-ok hover:bg-green-200"><x-lucide-check class="h-4 w-4" /> Publier</button>
                            <button wire:click="supprimer({{ $a->id }})" wire:confirm="Supprimer définitivement cet avis ?" class="btn-ghost px-2.5 py-1.5 text-xs text-dispo-full hover:bg-dispo-full-bg">Supprimer</button>
                        @endif
                    </div>
                </div>
            @endforeach
        </div>
    @endif
</div>
