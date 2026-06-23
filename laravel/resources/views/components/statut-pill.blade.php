@props(['statut' => 'ok', 'label' => null])
@php
    $map = [
        'ok'   => ['cls' => 'bg-dispo-ok-bg text-dispo-ok', 'dot' => 'bg-dispo-ok', 'txt' => 'Disponible'],
        'warn' => ['cls' => 'bg-dispo-warn-bg text-dispo-warn', 'dot' => 'bg-dispo-warn', 'txt' => 'Tendu'],
        'full' => ['cls' => 'bg-dispo-full-bg text-dispo-full', 'dot' => 'bg-dispo-full', 'txt' => 'Complet'],
    ];
    $s = $map[$statut] ?? $map['ok'];
@endphp
<span {{ $attributes->merge(['class' => 'pill ' . $s['cls']]) }}>
    <span class="h-1.5 w-1.5 rounded-full {{ $s['dot'] }} {{ $statut === 'ok' ? 'animate-pulse-dot' : '' }}"></span>
    {{ $label ?? $s['txt'] }}
</span>
