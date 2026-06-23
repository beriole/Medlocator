<div class="mx-auto max-w-7xl px-4 py-10 sm:px-6">
    @php
        $typeMeta = [
            'recrutement' => ['Recrutement', 'bg-accent-100 text-accent-600', 'briefcase'],
            'information' => ['Information', 'bg-brand-100 text-brand-600', 'info'],
            'evenement'   => ['Événement', 'bg-purple-100 text-purple-600', 'calendar'],
            'urgence'     => ['Urgence', 'bg-dispo-full-bg text-dispo-full', 'triangle-alert'],
        ];
    @endphp

    <div class="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
            <h1 class="font-display text-3xl font-bold text-brand-800">Annonces des établissements</h1>
            <p class="mt-1 text-brand-600">Recrutements, informations et événements des hôpitaux de Yaoundé.</p>
        </div>
        <select wire:model.live="type" class="input max-w-[200px] py-2 text-sm">
            <option value="">Tous les types</option>
            @foreach ($typeMeta as $k => $m)
                <option value="{{ $k }}">{{ $m[0] }}</option>
            @endforeach
        </select>
    </div>

    @if ($annonces->isEmpty())
        <x-empty-state icon="megaphone" title="Aucune annonce" message="Il n'y a pas encore d'annonce publiée." />
    @else
        <div class="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            @foreach ($annonces as $annonce)
                @php $m = $typeMeta[$annonce->type_annonce] ?? $typeMeta['information']; @endphp
                <article class="card animate-fade-up flex flex-col p-5 {{ $annonce->est_boostee ? 'ring-2 ring-brand-400' : '' }}">
                    <div class="flex items-center justify-between gap-2">
                        <span class="pill {{ $m[1] }}">
                            <x-dynamic-component :component="'lucide-' . $m[2]" class="h-3.5 w-3.5" /> {{ $m[0] }}
                        </span>
                        @if ($annonce->est_boostee)
                            <span class="pill bg-amber-100 text-amber-600"><x-lucide-sparkles class="h-3.5 w-3.5" /> En avant</span>
                        @endif
                    </div>
                    <h3 class="mt-3 font-display text-lg font-semibold text-brand-800">{{ $annonce->titre }}</h3>
                    <p class="mt-2 flex-1 text-sm text-brand-600 line-clamp-4">{{ $annonce->description }}</p>
                    <div class="mt-4 flex items-center gap-2 border-t border-brand-50 pt-3 text-sm text-brand-500">
                        <x-lucide-hospital class="h-4 w-4 text-brand-400" />
                        {{ $annonce->operateur?->etablissement?->nom ?? 'Établissement' }}
                        <span class="ml-auto text-xs text-brand-400">{{ $annonce->created_at?->diffForHumans() }}</span>
                    </div>
                </article>
            @endforeach
        </div>

        <div class="mt-8">{{ $annonces->links() }}</div>
    @endif
</div>
