<div class="space-y-6">
    {{-- Alertes --}}
    @if ($aValider > 0 || $avisEnAttente > 0)
        <div class="flex flex-wrap gap-3">
            @if ($aValider > 0)
                <a href="{{ route('admin.operateurs') }}" class="flex items-center gap-3 rounded-xl border border-dispo-warn-bg bg-dispo-warn-bg px-4 py-3 text-sm font-medium text-dispo-warn transition hover:brightness-95">
                    <x-lucide-user-check class="h-5 w-5" /> {{ $aValider }} opérateur(s) à valider
                </a>
            @endif
            @if ($avisEnAttente > 0)
                <a href="{{ route('admin.avis') }}" class="flex items-center gap-3 rounded-xl border border-accent-100 bg-accent-50 px-4 py-3 text-sm font-medium text-accent-700 transition hover:brightness-95">
                    <x-lucide-message-square class="h-5 w-5" /> {{ $avisEnAttente }} avis à modérer
                </a>
            @endif
        </div>
    @endif

    {{-- Stats --}}
    <div class="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        <x-stat-card label="Utilisateurs" :value="$stats['utilisateurs']" icon="users" tone="brand" />
        <x-stat-card label="Établissements" :value="$stats['etablissements']" icon="hospital" tone="accent" />
        <x-stat-card label="Lits disponibles" :value="$stats['lits']" icon="bed-double" tone="ok" />
        <x-stat-card label="Rendez-vous" :value="$stats['rendezvous']" icon="calendar-check" tone="brand" />
        <x-stat-card label="Revenus" :value="number_format($stats['revenus'], 0, ',', ' ').' XAF'" icon="wallet" tone="ok" />
    </div>

    <div class="grid gap-6 lg:grid-cols-3">
        {{-- Répartition établissements --}}
        <div class="card p-5 lg:col-span-2">
            <h3 class="mb-4 font-display text-lg font-semibold text-brand-800">Répartition des établissements</h3>
            @php
                $labels = ['hopital' => 'Hôpitaux', 'clinique' => 'Cliniques', 'centre_sante' => 'Centres de santé', 'urgences' => 'Urgences'];
                $max = max($repartition->max() ?? 1, 1);
            @endphp
            <div class="space-y-3">
                @foreach ($labels as $key => $lib)
                    @php $val = $repartition[$key] ?? 0; @endphp
                    <div>
                        <div class="mb-1 flex justify-between text-sm">
                            <span class="text-brand-600">{{ $lib }}</span>
                            <span class="font-semibold tabular-nums text-brand-800">{{ $val }}</span>
                        </div>
                        <div class="h-2.5 overflow-hidden rounded-full bg-brand-100">
                            <div class="h-full rounded-full bg-gradient-to-r from-brand-500 to-accent-500 transition-all duration-500" style="width: {{ $val / $max * 100 }}%"></div>
                        </div>
                    </div>
                @endforeach
            </div>
        </div>

        {{-- Dernières inscriptions --}}
        <div class="card p-5">
            <h3 class="mb-4 font-display text-lg font-semibold text-brand-800">Dernières inscriptions</h3>
            <div class="space-y-3">
                @foreach ($dernieresInscriptions as $u)
                    <div class="flex items-center gap-3">
                        <span class="flex h-9 w-9 items-center justify-center rounded-full bg-brand-100 text-xs font-semibold text-brand-600">{{ $u->initiales }}</span>
                        <div class="min-w-0 flex-1">
                            <p class="truncate text-sm font-medium text-brand-800">{{ $u->nom_complet }}</p>
                            <p class="truncate text-xs text-brand-400">{{ $u->created_at->diffForHumans() }}</p>
                        </div>
                        <span class="pill bg-brand-100 capitalize text-brand-600">{{ $u->role }}</span>
                    </div>
                @endforeach
            </div>
        </div>
    </div>
</div>
