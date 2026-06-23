<div>
    @php $e = $etablissement; @endphp
    {{-- En-tête --}}
    <section class="bg-gradient-to-br from-brand-600 to-accent-700 text-white">
        <div class="mx-auto max-w-7xl px-4 py-10 sm:px-6">
            <a href="{{ route('carte.publique') }}" class="inline-flex items-center gap-1.5 text-sm text-white/80 hover:text-white">
                <x-lucide-arrow-left class="h-4 w-4" /> Retour à la carte
            </a>
            <div class="mt-4 flex flex-wrap items-end justify-between gap-4">
                <div>
                    <span class="pill bg-white/20 text-white capitalize">{{ str_replace('_', ' ', $e->type) }}</span>
                    <h1 class="mt-3 font-display text-3xl font-bold sm:text-4xl">{{ $e->nom }}</h1>
                    <p class="mt-2 flex items-center gap-1.5 text-white/85">
                        <x-lucide-map-pin class="h-4 w-4" /> {{ $e->adresse }}{{ $e->quartier ? ', '.$e->quartier : '' }}
                    </p>
                </div>
                <div class="rounded-2xl bg-white/10 px-5 py-4 backdrop-blur">
                    <p class="text-xs text-white/70">Lits disponibles</p>
                    <p class="font-display text-3xl font-bold tabular-nums">{{ $e->lits_disponibles }}<span class="text-base font-medium text-white/70"> / {{ $e->lits_total }}</span></p>
                </div>
            </div>
        </div>
    </section>

    <div class="mx-auto max-w-7xl px-4 py-10 sm:px-6">
        <div class="grid gap-8 lg:grid-cols-[1fr_340px]">
            <div class="space-y-10">
                @if ($e->description)
                    <p class="text-brand-600">{{ $e->description }}</p>
                @endif

                {{-- Services --}}
                <div>
                    <h2 class="mb-4 font-display text-xl font-bold text-brand-800">Services & disponibilité</h2>
                    <div class="grid gap-3 sm:grid-cols-2">
                        @foreach ($e->services as $service)
                            <div class="card p-4">
                                <div class="flex items-start justify-between gap-2">
                                    <div>
                                        <p class="font-semibold text-brand-800">{{ $service->nom }}</p>
                                        <p class="text-xs capitalize text-brand-400">{{ str_replace('_', ' ', $service->type_service) }}</p>
                                    </div>
                                    <x-statut-pill :statut="$service->statut_dispo" />
                                </div>
                                <div class="mt-3 flex items-center justify-between">
                                    <x-lits-badge :disponibles="$service->lits_disponibles" :total="$service->lits_total" />
                                    @php $pct = $service->lits_total > 0 ? round($service->lits_occupes / $service->lits_total * 100) : 0; @endphp
                                    <span class="text-xs text-brand-400">{{ $pct }}% occupé</span>
                                </div>
                                <div class="mt-2 h-1.5 overflow-hidden rounded-full bg-brand-100">
                                    <div class="h-full rounded-full bg-brand-500" style="width: {{ $pct }}%"></div>
                                </div>
                            </div>
                        @endforeach
                    </div>
                </div>

                {{-- Spécialistes --}}
                @if ($e->specialistes->isNotEmpty())
                    <div>
                        <h2 class="mb-4 font-display text-xl font-bold text-brand-800">Spécialistes</h2>
                        <div class="grid gap-3 sm:grid-cols-2">
                            @foreach ($e->specialistes as $spe)
                                <div class="card flex items-center gap-3 p-4">
                                    <span class="flex h-11 w-11 items-center justify-center rounded-full bg-brand-100 font-semibold text-brand-600">
                                        {{ mb_substr($spe->prenom ?? $spe->nom, 0, 1) }}{{ mb_substr($spe->nom, 0, 1) }}
                                    </span>
                                    <div class="min-w-0 flex-1">
                                        <p class="truncate font-semibold text-brand-800">{{ $spe->nom_complet }}</p>
                                        <p class="truncate text-sm text-brand-500">{{ $spe->specialite }}</p>
                                    </div>
                                    <x-statut-pill :statut="$spe->statut === 'disponible' ? 'ok' : ($spe->statut === 'en_consultation' ? 'warn' : 'full')"
                                                   :label="ucfirst(str_replace('_',' ',$spe->statut))" />
                                </div>
                            @endforeach
                        </div>
                    </div>
                @endif

                {{-- Avis --}}
                @if ($e->commentaires->isNotEmpty())
                    <div>
                        <h2 class="mb-4 font-display text-xl font-bold text-brand-800">Avis des patients</h2>
                        <div class="space-y-3">
                            @foreach ($e->commentaires as $avis)
                                <div class="card p-4">
                                    <div class="flex items-center justify-between">
                                        <p class="font-semibold text-brand-800">{{ $avis->objet ?? 'Avis' }}</p>
                                        @if ($avis->note)
                                            <div class="flex items-center gap-0.5">
                                                @for ($i = 1; $i <= 5; $i++)
                                                    <x-lucide-star class="h-4 w-4 {{ $i <= $avis->note ? 'fill-amber-400 text-amber-400' : 'text-brand-200' }}" />
                                                @endfor
                                            </div>
                                        @endif
                                    </div>
                                    <p class="mt-1.5 text-sm text-brand-600">{{ $avis->message }}</p>
                                </div>
                            @endforeach
                        </div>
                    </div>
                @endif
            </div>

            {{-- Aside --}}
            <aside class="space-y-4">
                <div class="card p-5">
                    <h3 class="font-display font-semibold text-brand-800">Prendre rendez-vous</h3>
                    <p class="mt-1 text-sm text-brand-500">Connectez-vous pour réserver un créneau avec un spécialiste.</p>
                    <a href="{{ route('login') }}" class="btn-primary mt-4 w-full">
                        <x-lucide-calendar-check class="h-5 w-5" /> Se connecter pour réserver
                    </a>
                    <a href="{{ route('register') }}" class="mt-2 block text-center text-sm font-medium text-brand-600 hover:text-brand-700">Créer un compte</a>
                </div>

                <div class="card space-y-3 p-5 text-sm">
                    @if ($e->telephone)
                        <div class="flex items-center gap-2 text-brand-700"><x-lucide-phone class="h-4 w-4 text-brand-400" /> {{ $e->telephone }}</div>
                    @endif
                    @if ($e->email)
                        <div class="flex items-center gap-2 text-brand-700"><x-lucide-mail class="h-4 w-4 text-brand-400" /> {{ $e->email }}</div>
                    @endif
                    <div class="flex items-center gap-2 text-brand-700"><x-lucide-map-pin class="h-4 w-4 text-brand-400" /> {{ $e->quartier ?? $e->adresse }}</div>
                </div>
            </aside>
        </div>
    </div>
</div>
