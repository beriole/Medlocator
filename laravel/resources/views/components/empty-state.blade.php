@props(['icon' => 'inbox', 'title' => 'Rien à afficher', 'message' => null])
<div {{ $attributes->merge(['class' => 'flex flex-col items-center justify-center rounded-2xl border border-dashed border-brand-200 bg-white/60 px-6 py-14 text-center']) }}>
    <span class="flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-100 text-brand-500">
        <x-dynamic-component :component="'lucide-' . $icon" class="h-7 w-7" />
    </span>
    <h3 class="mt-4 font-display text-lg font-semibold text-brand-800">{{ $title }}</h3>
    @if ($message)
        <p class="mt-1 max-w-sm text-sm text-brand-500">{{ $message }}</p>
    @endif
    @isset($action)
        <div class="mt-5">{{ $action }}</div>
    @endisset
</div>
