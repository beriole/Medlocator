@php
    $user = auth()->user();
    $role = $user?->role;

    $nav = match ($role) {
        'admin' => [
            ['route' => 'admin.dashboard', 'label' => 'Tableau de bord', 'icon' => 'layout-dashboard'],
            ['route' => 'admin.etablissements', 'label' => 'Établissements', 'icon' => 'hospital'],
            ['route' => 'admin.operateurs', 'label' => 'Opérateurs', 'icon' => 'user-check'],
            ['route' => 'admin.utilisateurs', 'label' => 'Utilisateurs', 'icon' => 'users'],
            ['route' => 'admin.avis', 'label' => 'Modération avis', 'icon' => 'message-square'],
            ['route' => 'admin.paiements', 'label' => 'Paiements', 'icon' => 'credit-card'],
        ],
        'operateur' => [
            ['route' => 'operateur.dashboard', 'label' => 'Tableau de bord', 'icon' => 'layout-dashboard'],
            ['route' => 'operateur.lits', 'label' => 'Disponibilité des lits', 'icon' => 'bed'],
            ['route' => 'operateur.specialistes', 'label' => 'Spécialistes', 'icon' => 'stethoscope'],
            ['route' => 'operateur.demandes', 'label' => 'Demandes', 'icon' => 'inbox'],
            ['route' => 'operateur.annonces', 'label' => 'Annonces', 'icon' => 'megaphone'],
            ['route' => 'operateur.paiements', 'label' => 'Paiements', 'icon' => 'credit-card'],
        ],
        default => [
            ['route' => 'patient.dashboard', 'label' => 'Tableau de bord', 'icon' => 'layout-dashboard'],
            ['route' => 'patient.etablissements', 'label' => 'Rechercher', 'icon' => 'search'],
            ['route' => 'patient.carte', 'label' => 'Carte', 'icon' => 'map'],
            ['route' => 'patient.rendezvous', 'label' => 'Mes rendez-vous', 'icon' => 'calendar-check'],
            ['route' => 'patient.demandes', 'label' => 'Mes demandes', 'icon' => 'file-text'],
        ],
    };

    $espaceLabel = match ($role) {
        'admin' => 'Administration',
        'operateur' => 'Espace opérateur',
        default => 'Espace patient',
    };
@endphp
<!DOCTYPE html>
<html lang="fr" class="h-full">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <meta name="csrf-token" content="{{ csrf_token() }}">
    <title>{{ $title ?? 'MedLocator' }} · MedLocator</title>
    @vite(['resources/css/app.css', 'resources/js/app.js'])
    @stack('head')
    @livewireStyles
</head>
<body class="h-full bg-brand-50 font-sans text-brand-800" x-data="{ sidebar: false }">
<div class="min-h-full lg:flex">
    {{-- ───────── Sidebar ───────── --}}
    <aside class="fixed inset-y-0 left-0 z-50 w-72 transform border-r border-brand-100 bg-white transition-transform duration-300 lg:static lg:translate-x-0"
           :class="sidebar ? 'translate-x-0' : '-translate-x-full'">
        <div class="flex h-16 items-center gap-2.5 border-b border-brand-100 px-5">
            <a href="{{ route('accueil') }}" class="flex items-center gap-2.5">
                <span class="flex h-9 w-9 items-center justify-center rounded-lg bg-brand-600 text-white">
                    <x-lucide-heart-pulse class="h-5 w-5" />
                </span>
                <span class="font-display text-lg font-bold text-brand-800">Med<span class="text-brand-600">Locator</span></span>
            </a>
        </div>

        <div class="px-4 py-3">
            <p class="px-2 text-xs font-semibold uppercase tracking-wider text-brand-400">{{ $espaceLabel }}</p>
        </div>

        <nav class="space-y-1 px-3">
            @foreach ($nav as $item)
                @php $active = request()->routeIs($item['route']); @endphp
                <a href="{{ route($item['route']) }}" wire:navigate
                   class="group flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition
                          {{ $active ? 'bg-brand-600 text-white shadow-card' : 'text-brand-700 hover:bg-brand-100' }}">
                    <x-dynamic-component :component="'lucide-' . $item['icon']" class="h-5 w-5 {{ $active ? 'text-white' : 'text-brand-500 group-hover:text-brand-700' }}" />
                    {{ $item['label'] }}
                </a>
            @endforeach
        </nav>

        <div class="absolute inset-x-0 bottom-0 border-t border-brand-100 p-3">
            <a href="{{ route('profile.edit') }}" class="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-brand-700 hover:bg-brand-100">
                <x-lucide-settings class="h-5 w-5 text-brand-500" /> Mon profil
            </a>
            <form method="POST" action="{{ route('logout') }}">
                @csrf
                <button type="submit" class="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-dispo-full hover:bg-dispo-full-bg">
                    <x-lucide-log-out class="h-5 w-5" /> Déconnexion
                </button>
            </form>
        </div>
    </aside>

    {{-- Overlay mobile --}}
    <div x-show="sidebar" x-cloak @click="sidebar = false" class="fixed inset-0 z-40 bg-brand-900/40 backdrop-blur-sm lg:hidden"></div>

    {{-- ───────── Contenu ───────── --}}
    <div class="flex min-w-0 flex-1 flex-col">
        <header class="sticky top-0 z-30 flex h-16 items-center gap-3 border-b border-brand-100 bg-white/90 px-4 backdrop-blur-md sm:px-6">
            <button @click="sidebar = true" class="rounded-lg p-2 text-brand-700 hover:bg-brand-100 lg:hidden" aria-label="Ouvrir le menu">
                <x-lucide-menu class="h-6 w-6" />
            </button>

            <div class="min-w-0 flex-1">
                <h1 class="truncate font-display text-lg font-semibold text-brand-800">{{ $title ?? 'Tableau de bord' }}</h1>
            </div>

            <livewire:shared.notification-bell />

            <div x-data="{ menu: false }" class="relative">
                <button @click="menu = !menu" class="flex items-center gap-2 rounded-xl py-1.5 pl-1.5 pr-2.5 hover:bg-brand-100">
                    <span class="flex h-9 w-9 items-center justify-center rounded-lg bg-brand-600 text-sm font-semibold text-white">{{ $user->initiales }}</span>
                    <span class="hidden text-sm font-medium text-brand-800 sm:block">{{ $user->prenom ?: $user->nom }}</span>
                    <x-lucide-chevron-down class="hidden h-4 w-4 text-brand-500 sm:block" />
                </button>
                <div x-show="menu" x-cloak @click.outside="menu = false" x-transition
                     class="absolute right-0 mt-2 w-56 overflow-hidden rounded-xl border border-brand-100 bg-white shadow-card-hover">
                    <div class="border-b border-brand-100 px-4 py-3">
                        <p class="text-sm font-semibold text-brand-800">{{ $user->nom_complet }}</p>
                        <p class="truncate text-xs text-brand-500">{{ $user->email }}</p>
                    </div>
                    <a href="{{ route('profile.edit') }}" class="block px-4 py-2.5 text-sm text-brand-700 hover:bg-brand-50">Mon profil</a>
                    <form method="POST" action="{{ route('logout') }}">
                        @csrf
                        <button type="submit" class="block w-full px-4 py-2.5 text-left text-sm text-dispo-full hover:bg-dispo-full-bg">Déconnexion</button>
                    </form>
                </div>
            </div>
        </header>

        <main class="flex-1 px-4 py-6 sm:px-6 lg:px-8">
            <div class="mx-auto max-w-7xl">
                {{ $slot }}
            </div>
        </main>
    </div>
</div>

{{-- Toasts --}}
<div x-data="{ toasts: [] }"
     @toast.window="
        const id = Date.now();
        toasts.push({ id, message: $event.detail.message, type: $event.detail.type || 'success' });
        setTimeout(() => toasts = toasts.filter(t => t.id !== id), 4000);
     "
     class="fixed bottom-5 right-5 z-[100] flex w-80 max-w-[90vw] flex-col gap-2" aria-live="polite">
    <template x-for="toast in toasts" :key="toast.id">
        <div x-transition.opacity.duration.300ms
             class="flex items-start gap-3 rounded-xl border bg-white p-4 shadow-card-hover"
             :class="toast.type === 'error' ? 'border-dispo-full-bg' : 'border-dispo-ok-bg'">
            <span class="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full"
                  :class="toast.type === 'error' ? 'bg-dispo-full-bg text-dispo-full' : 'bg-dispo-ok-bg text-dispo-ok'">
                <svg class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.5"><path stroke-linecap="round" stroke-linejoin="round" d="M5 13l4 4L19 7" x-show="toast.type !== 'error'"/><path stroke-linecap="round" stroke-linejoin="round" d="M6 18L18 6M6 6l12 12" x-show="toast.type === 'error'"/></svg>
            </span>
            <p class="flex-1 text-sm font-medium text-brand-800" x-text="toast.message"></p>
        </div>
    </template>
</div>

@livewireScripts
@stack('scripts')
</body>
</html>
