@props(['disponibles' => 0, 'total' => 0])
@php
    $d = (int) $disponibles;
    $statut = $d <= 0 ? 'full' : (($total > 0 && $d / max($total, 1) < 0.2) ? 'warn' : 'ok');
    $color = ['ok' => 'text-dispo-ok', 'warn' => 'text-dispo-warn', 'full' => 'text-dispo-full'][$statut];
@endphp
<span {{ $attributes->merge(['class' => 'inline-flex items-baseline gap-1 font-semibold tabular-nums ' . $color]) }}>
    <span class="text-lg leading-none">{{ $d }}</span>
    <span class="text-xs font-medium text-brand-400">/ {{ (int) $total }} lits</span>
</span>
