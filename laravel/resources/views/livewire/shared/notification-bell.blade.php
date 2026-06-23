<div class="relative" x-data="{ open: @entangle('open') }"
     x-init="
        if (window.Echo) {
            window.Echo.private('utilisateur.{{ auth()->id() }}')
                .listen('.notification.recue', () => {
                    $wire.$refresh();
                    window.dispatchEvent(new CustomEvent('toast', { detail: { message: 'Nouvelle notification reçue', type: 'success' } }));
                });
        }
     ">
    <button @click="open = !open" class="relative rounded-xl p-2.5 text-brand-600 hover:bg-brand-100" aria-label="Notifications">
        <x-lucide-bell class="h-5 w-5" />
        @if ($this->nonLus > 0)
            <span class="absolute -right-0.5 -top-0.5 flex h-5 min-w-[1.25rem] items-center justify-center rounded-full bg-dispo-full px-1 text-[10px] font-bold text-white">
                {{ $this->nonLus > 9 ? '9+' : $this->nonLus }}
            </span>
        @endif
    </button>

    <div x-show="open" x-cloak @click.outside="open = false" x-transition
         class="absolute right-0 z-50 mt-2 w-80 overflow-hidden rounded-2xl border border-brand-100 bg-white shadow-card-hover">
        <div class="flex items-center justify-between border-b border-brand-100 px-4 py-3">
            <p class="font-display text-sm font-semibold text-brand-800">Notifications</p>
            @if ($this->nonLus > 0)
                <button wire:click="toutMarquerLu" class="text-xs font-medium text-brand-600 hover:text-brand-700">Tout marquer lu</button>
            @endif
        </div>
        <div class="max-h-96 overflow-y-auto">
            @forelse ($this->notifications as $notif)
                <div class="flex gap-3 border-b border-brand-50 px-4 py-3 {{ $notif->lu ? '' : 'bg-brand-50/60' }}">
                    <span class="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-brand-100 text-brand-600">
                        <x-lucide-info class="h-4 w-4" />
                    </span>
                    <div class="min-w-0">
                        <p class="text-sm text-brand-800">{{ $notif->message }}</p>
                        <p class="mt-0.5 text-xs text-brand-400">{{ $notif->created_at?->diffForHumans() }}</p>
                    </div>
                </div>
            @empty
                <div class="px-4 py-10 text-center text-sm text-brand-400">
                    <x-lucide-bell-off class="mx-auto mb-2 h-7 w-7" />
                    Aucune notification.
                </div>
            @endforelse
        </div>
    </div>
</div>
