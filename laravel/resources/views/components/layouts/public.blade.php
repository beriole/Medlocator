<!DOCTYPE html>
<html lang="fr" class="h-full">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <meta name="csrf-token" content="{{ csrf_token() }}">
    <title>{{ $title ?? 'MedLocator — Disponibilité hospitalière à Yaoundé' }}</title>
    <meta name="description" content="Vérifiez en temps réel la disponibilité des lits hospitaliers et des spécialistes à Yaoundé. Géolocalisation, rendez-vous et paiement mobile.">
    @vite(['resources/css/app.css', 'resources/js/app.js'])
    @stack('head')
    @livewireStyles
</head>
<body class="min-h-full bg-brand-50 font-sans text-brand-800">
    <a href="#contenu" class="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-brand-600 focus:px-4 focus:py-2 focus:text-white">Aller au contenu</a>

    <header x-data="{ open: false, scrolled: false }" @scroll.window="scrolled = window.scrollY > 12"
            class="sticky top-0 z-40 transition-all duration-300"
            :class="scrolled ? 'bg-white/90 shadow-card backdrop-blur-md' : 'bg-transparent'">
        <nav class="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3.5 sm:px-6">
            <a href="{{ route('accueil') }}" class="flex items-center gap-2.5">
                <span class="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-600 text-white shadow-card">
                    <x-lucide-heart-pulse class="h-6 w-6" />
                </span>
                <span class="font-display text-xl font-bold text-brand-800">Med<span class="text-brand-600">Locator</span></span>
            </a>

            <div class="hidden items-center gap-1 md:flex">
                <a href="{{ route('accueil') }}" class="rounded-lg px-3 py-2 text-sm font-medium text-brand-700 transition hover:bg-brand-100">Accueil</a>
                <a href="{{ route('carte.publique') }}" class="rounded-lg px-3 py-2 text-sm font-medium text-brand-700 transition hover:bg-brand-100">Carte des hôpitaux</a>
                <a href="{{ route('annonces.publiques') }}" class="rounded-lg px-3 py-2 text-sm font-medium text-brand-700 transition hover:bg-brand-100">Annonces</a>
                <a href="{{ route('accueil') }}#comment" class="rounded-lg px-3 py-2 text-sm font-medium text-brand-700 transition hover:bg-brand-100">Comment ça marche</a>
            </div>

            <div class="hidden items-center gap-2 md:flex">
                @auth
                    <a href="{{ route('dashboard') }}" class="btn-primary">Mon espace</a>
                @else
                    <a href="{{ route('login') }}" class="btn-ghost">Connexion</a>
                    <a href="{{ route('register') }}" class="btn-primary">Créer un compte</a>
                @endauth
            </div>

            <button @click="open = !open" class="md:hidden rounded-lg p-2 text-brand-700 hover:bg-brand-100" aria-label="Menu">
                <x-lucide-menu x-show="!open" class="h-6 w-6" />
                <x-lucide-x x-show="open" x-cloak class="h-6 w-6" />
            </button>
        </nav>

        <div x-show="open" x-cloak x-transition class="border-t border-brand-100 bg-white px-4 py-3 md:hidden">
            <div class="flex flex-col gap-1">
                <a href="{{ route('accueil') }}" class="rounded-lg px-3 py-2.5 font-medium text-brand-700 hover:bg-brand-100">Accueil</a>
                <a href="{{ route('carte.publique') }}" class="rounded-lg px-3 py-2.5 font-medium text-brand-700 hover:bg-brand-100">Carte des hôpitaux</a>
                <a href="{{ route('annonces.publiques') }}" class="rounded-lg px-3 py-2.5 font-medium text-brand-700 hover:bg-brand-100">Annonces</a>
                <div class="mt-2 flex flex-col gap-2 border-t border-brand-100 pt-3">
                    @auth
                        <a href="{{ route('dashboard') }}" class="btn-primary w-full">Mon espace</a>
                    @else
                        <a href="{{ route('login') }}" class="btn-outline w-full">Connexion</a>
                        <a href="{{ route('register') }}" class="btn-primary w-full">Créer un compte</a>
                    @endauth
                </div>
            </div>
        </div>
    </header>

    <main id="contenu">
        {{ $slot }}
    </main>

    <footer class="mt-20 border-t border-brand-100 bg-white">
        <div class="mx-auto grid max-w-7xl gap-8 px-4 py-12 sm:px-6 md:grid-cols-4">
            <div class="md:col-span-2">
                <div class="flex items-center gap-2.5">
                    <span class="flex h-9 w-9 items-center justify-center rounded-lg bg-brand-600 text-white">
                        <x-lucide-heart-pulse class="h-5 w-5" />
                    </span>
                    <span class="font-display text-lg font-bold text-brand-800">MedLocator</span>
                </div>
                <p class="mt-3 max-w-sm text-sm text-brand-600">Disponibilité en temps réel des lits hospitaliers et des spécialistes à Yaoundé. Trouvez les bons soins, au bon moment.</p>
            </div>
            <div>
                <h3 class="text-sm font-semibold text-brand-800">Plateforme</h3>
                <ul class="mt-3 space-y-2 text-sm text-brand-600">
                    <li><a href="{{ route('carte.publique') }}" class="hover:text-brand-700">Carte des hôpitaux</a></li>
                    <li><a href="{{ route('annonces.publiques') }}" class="hover:text-brand-700">Annonces</a></li>
                    <li><a href="{{ route('register') }}" class="hover:text-brand-700">Créer un compte</a></li>
                </ul>
            </div>
            <div>
                <h3 class="text-sm font-semibold text-brand-800">Contact</h3>
                <ul class="mt-3 space-y-2 text-sm text-brand-600">
                    <li>Yaoundé, Cameroun</li>
                    <li>contact@medlocator.cm</li>
                    <li>+237 600 000 000</li>
                </ul>
            </div>
        </div>
        <div class="border-t border-brand-100 py-5 text-center text-xs text-brand-500">
            © {{ date('Y') }} MedLocator — IAI-Cameroun · UNIVERS BINAIRE SARL.
        </div>
    </footer>

    @livewireScripts
    @stack('scripts')
</body>
</html>
