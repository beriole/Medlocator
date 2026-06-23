@props(['label', 'value', 'icon' => 'activity', 'tone' => 'brand', 'sub' => null])
@php
    $tones = [
        'brand' => 'bg-brand-100 text-brand-600',
        'accent' => 'bg-accent-100 text-accent-600',
        'ok' => 'bg-dispo-ok-bg text-dispo-ok',
        'warn' => 'bg-dispo-warn-bg text-dispo-warn',
        'full' => 'bg-dispo-full-bg text-dispo-full',
    ];
    $t = $tones[$tone] ?? $tones['brand'];
@endphp
<div {{ $attributes->merge(['class' => 'card animate-fade-up p-5']) }}>
    <div class="flex items-start justify-between gap-3">
        <div class="min-w-0">
            <p class="text-sm font-medium text-brand-500">{{ $label }}</p>
            <p class="mt-1 font-display text-3xl font-bold tabular-nums text-brand-800">{{ $value }}</p>
            @if ($sub)
                <p class="mt-1 text-xs text-brand-400">{{ $sub }}</p>
            @endif
        </div>
        <span class="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl {{ $t }}">
            <x-dynamic-component :component="'lucide-' . $icon" class="h-6 w-6" />
        </span>
    </div>
</div>
