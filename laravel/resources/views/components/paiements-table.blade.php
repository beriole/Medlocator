@props(['paiements', 'showUser' => false])
@php
    $objetMeta = [
        'rendezvous' => 'Rendez-vous', 'boost_annonce' => "Boost d'annonce", 'boost_compte' => 'Boost de compte',
    ];
    $statutMeta = [
        'en_attente' => ['En attente', 'warn'], 'valide' => ['Validé', 'ok'],
        'echoue' => ['Échoué', 'full'], 'rembourse' => ['Remboursé', 'warn'],
    ];
@endphp
<div class="card overflow-hidden">
    <div class="overflow-x-auto">
        <table class="w-full text-sm">
            <thead>
                <tr class="border-b border-brand-100 text-left text-xs uppercase tracking-wider text-brand-400">
                    <th class="px-4 py-3 font-semibold">Référence</th>
                    @if ($showUser)<th class="px-4 py-3 font-semibold">Utilisateur</th>@endif
                    <th class="px-4 py-3 font-semibold">Objet</th>
                    <th class="px-4 py-3 font-semibold">Moyen</th>
                    <th class="px-4 py-3 text-right font-semibold">Montant</th>
                    <th class="px-4 py-3 font-semibold">Statut</th>
                    <th class="px-4 py-3 font-semibold">Date</th>
                </tr>
            </thead>
            <tbody class="divide-y divide-brand-50">
                @forelse ($paiements as $p)
                    @php $sm = $statutMeta[$p->statut]; @endphp
                    <tr class="hover:bg-brand-50/50">
                        <td class="px-4 py-3 font-mono text-xs text-brand-500">{{ $p->reference ?? '—' }}</td>
                        @if ($showUser)<td class="px-4 py-3 text-brand-700">{{ $p->user?->nom_complet ?? '—' }}</td>@endif
                        <td class="px-4 py-3 text-brand-700">{{ $objetMeta[$p->objet_type] ?? $p->objet_type }}</td>
                        <td class="px-4 py-3 capitalize text-brand-600">{{ str_replace('_', ' ', $p->moyen_paiement) }}</td>
                        <td class="px-4 py-3 text-right font-semibold tabular-nums text-brand-800">{{ number_format($p->montant, 0, ',', ' ') }} {{ $p->devise }}</td>
                        <td class="px-4 py-3"><x-statut-pill :statut="$sm[1]" :label="$sm[0]" /></td>
                        <td class="px-4 py-3 text-brand-500">{{ $p->created_at?->format('d/m/Y H:i') }}</td>
                    </tr>
                @empty
                    <tr><td colspan="{{ $showUser ? 7 : 6 }}" class="px-4 py-10 text-center text-brand-400">Aucun paiement enregistré.</td></tr>
                @endforelse
            </tbody>
        </table>
    </div>
</div>
