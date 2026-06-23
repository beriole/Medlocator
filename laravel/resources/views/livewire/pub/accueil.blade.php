<div>
    {{-- ───────────── HERO ───────────── --}}
    <section class="relative overflow-hidden">
        <div class="pointer-events-none absolute inset-0 -z-10">
            <div class="absolute -left-24 -top-24 h-96 w-96 rounded-full bg-brand-200/50 blur-3xl"></div>
            <div class="absolute right-0 top-32 h-80 w-80 rounded-full bg-accent-100/60 blur-3xl"></div>
        </div>

        <div class="mx-auto grid max-w-7xl items-center gap-12 px-4 pb-16 pt-12 sm:px-6 lg:grid-cols-2 lg:pt-20">
            <div class="animate-fade-up">
                <span class="pill bg-white text-brand-600 shadow-card ring-1 ring-brand-100">
                    <span class="h-1.5 w-1.5 rounded-full bg-dispo-ok animate-pulse-dot"></span>
                    Données en temps réel · Yaoundé
                </span>
                <h1 class="mt-5 font-display text-4xl font-bold leading-tight text-brand-800 sm:text-5xl lg:text-6xl">
                    Trouvez un lit <span class="text-brand-600">disponible</span> en quelques secondes.
                </h1>
                <p class="mt-5 max-w-xl text-lg text-brand-600">
                    MedLocator affiche la disponibilité réelle des lits hospitaliers et des spécialistes à Yaoundé.
                    Localisez, comparez, prenez rendez-vous — sans appels interminables.
                </p>
                <div class="mt-8 flex flex-wrap gap-3">
                    <a href="{{ route('carte.publique') }}" class="btn-primary text-base">
                        <x-lucide-map-pin class="h-5 w-5" /> Voir la carte
                    </a>
                    <a href="{{ route('register') }}" class="btn-outline text-base">
                        Créer un compte gratuit <x-lucide-arrow-right class="h-5 w-5" />
                    </a>
                </div>

                <dl class="mt-10 grid max-w-lg grid-cols-3 gap-4 border-t border-brand-100 pt-6">
                    <div>
                        <dt class="text-xs font-medium text-brand-500">Établissements</dt>
                        <dd class="font-display text-2xl font-bold text-brand-800">{{ $stats['etablissements'] }}</dd>
                    </div>
                    <div>
                        <dt class="text-xs font-medium text-brand-500">Lits disponibles</dt>
                        <dd class="font-display text-2xl font-bold text-dispo-ok">{{ $stats['lits'] }}</dd>
                    </div>
                    <div>
                        <dt class="text-xs font-medium text-brand-500">Spécialistes</dt>
                        <dd class="font-display text-2xl font-bold text-brand-800">{{ $stats['specialistes'] }}</dd>
                    </div>
                </dl>
            </div>

            {{-- Carte visuelle "live" --}}
            <div class="animate-fade-up [animation-delay:120ms]">
                <div class="card overflow-hidden p-2">
                    <div class="rounded-xl bg-gradient-to-br from-brand-600 to-accent-600 p-5 text-white">
                        <div class="flex items-center justify-between">
                            <div class="flex items-center gap-2">
                                <x-lucide-radio class="h-5 w-5" />
                                <span class="text-sm font-semibold">Disponibilité en direct</span>
                            </div>
                            <span class="pill bg-white/20 text-white">Maintenant</span>
                        </div>
                        <p class="mt-4 font-display text-4xl font-bold tabular-nums">{{ $stats['lits'] }} lits</p>
                        <p class="text-sm text-white/80">prêts à accueillir des patients</p>
                    </div>
                    <div class="space-y-2 p-3">
                        @foreach ($etablissements as $etab)
                            <a href="{{ route('etablissement.public', $etab) }}" class="flex items-center justify-between gap-3 rounded-xl border border-brand-100 p-3 transition hover:border-brand-200 hover:bg-brand-50">
                                <div class="min-w-0">
                                    <p class="truncate text-sm font-semibold text-brand-800">{{ $etab->nom }}</p>
                                    <p class="text-xs text-brand-500">{{ $etab->quartier }}</p>
                                </div>
                                <div class="flex items-center gap-3">
                                    <x-lits-badge :disponibles="$etab->lits_disponibles" :total="$etab->lits_total" />
                                    <x-statut-pill :statut="$etab->statut_dispo" />
                                </div>
                            </a>
                        @endforeach
                    </div>
                </div>
            </div>
        </div>
    </section>

    {{-- ───────────── MÉTRIQUES / CONFIANCE ───────────── --}}
    <section class="border-y border-brand-100 bg-white">
        <div class="mx-auto grid max-w-7xl grid-cols-2 gap-6 px-4 py-10 sm:px-6 lg:grid-cols-4">
            @foreach ([
                ['icon' => 'hospital', 'val' => $stats['etablissements'], 'lab' => 'Hôpitaux & cliniques'],
                ['icon' => 'bed-double', 'val' => $stats['lits'], 'lab' => 'Lits disponibles'],
                ['icon' => 'stethoscope', 'val' => $stats['specialistes'], 'lab' => 'Spécialistes en ligne'],
                ['icon' => 'map-pinned', 'val' => $stats['quartiers'], 'lab' => 'Quartiers couverts'],
            ] as $m)
                <div class="flex items-center gap-4">
                    <span class="flex h-12 w-12 items-center justify-center rounded-xl bg-brand-100 text-brand-600">
                        <x-dynamic-component :component="'lucide-' . $m['icon']" class="h-6 w-6" />
                    </span>
                    <div>
                        <p class="font-display text-2xl font-bold tabular-nums text-brand-800">{{ $m['val'] }}</p>
                        <p class="text-sm text-brand-500">{{ $m['lab'] }}</p>
                    </div>
                </div>
            @endforeach
        </div>
    </section>

    {{-- ───────────── COMMENT ÇA MARCHE ───────────── --}}
    <section id="comment" class="mx-auto max-w-7xl px-4 py-20 sm:px-6">
        <div class="mx-auto max-w-2xl text-center">
            <span class="pill bg-brand-100 text-brand-600">Simple et rapide</span>
            <h2 class="mt-4 font-display text-3xl font-bold text-brand-800 sm:text-4xl">Comment ça marche</h2>
            <p class="mt-3 text-brand-600">Trois étapes pour accéder plus vite aux soins.</p>
        </div>

        <div class="mt-12 grid gap-6 md:grid-cols-3">
            @foreach ([
                ['n' => '01', 'icon' => 'search', 'titre' => 'Recherchez', 'txt' => "Filtrez par service, quartier ou spécialité. La disponibilité s'affiche en direct."],
                ['n' => '02', 'icon' => 'map', 'titre' => 'Localisez', 'txt' => "Visualisez les établissements proches de vous sur la carte interactive."],
                ['n' => '03', 'icon' => 'calendar-check', 'titre' => 'Réservez', 'txt' => "Prenez rendez-vous avec un spécialiste et suivez vos demandes en ligne."],
            ] as $step)
                <div class="card group relative p-6 transition hover:-translate-y-1 hover:shadow-card-hover">
                    <span class="font-display text-5xl font-bold text-brand-100">{{ $step['n'] }}</span>
                    <span class="absolute right-6 top-6 flex h-12 w-12 items-center justify-center rounded-xl bg-brand-600 text-white transition group-hover:bg-accent-600">
                        <x-dynamic-component :component="'lucide-' . $step['icon']" class="h-6 w-6" />
                    </span>
                    <h3 class="mt-4 font-display text-xl font-semibold text-brand-800">{{ $step['titre'] }}</h3>
                    <p class="mt-2 text-sm text-brand-600">{{ $step['txt'] }}</p>
                </div>
            @endforeach
        </div>
    </section>

    {{-- ───────────── CTA ───────────── --}}
    <section class="mx-auto max-w-7xl px-4 pb-20 sm:px-6">
        <div class="relative overflow-hidden rounded-3xl bg-gradient-to-br from-brand-600 via-brand-700 to-accent-700 px-6 py-14 text-center text-white sm:px-12">
            <div class="pointer-events-none absolute inset-0 opacity-20">
                <div class="absolute -right-10 -top-10 h-60 w-60 rounded-full bg-white blur-3xl"></div>
            </div>
            <h2 class="font-display text-3xl font-bold sm:text-4xl">Prêt à gagner du temps en urgence&nbsp;?</h2>
            <p class="mx-auto mt-3 max-w-xl text-white/85">Rejoignez MedLocator et accédez à la disponibilité hospitalière de Yaoundé en temps réel, où que vous soyez.</p>
            <div class="mt-8 flex flex-wrap justify-center gap-3">
                <a href="{{ route('register') }}" class="btn bg-white text-brand-700 hover:bg-brand-50">Créer un compte gratuit</a>
                <a href="{{ route('carte.publique') }}" class="btn border border-white/40 text-white hover:bg-white/10">Explorer la carte</a>
            </div>
        </div>
    </section>
</div>
