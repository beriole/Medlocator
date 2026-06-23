<!DOCTYPE html>
<html lang="fr" class="h-full">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <meta name="csrf-token" content="{{ csrf_token() }}">
    <title>{{ config('app.name', 'MedLocator') }}</title>
    @vite(['resources/css/app.css', 'resources/js/app.js'])
    @livewireStyles
</head>
<body class="h-full font-sans text-brand-800 antialiased">
    <div class="grid min-h-full lg:grid-cols-2">
        {{-- Volet marque --}}
        <div class="relative hidden flex-col justify-between overflow-hidden bg-gradient-to-br from-brand-600 via-brand-700 to-accent-700 p-12 text-white lg:flex">
            <div class="pointer-events-none absolute inset-0 opacity-20">
                <div class="absolute -left-10 top-10 h-72 w-72 rounded-full bg-white blur-3xl"></div>
                <div class="absolute bottom-0 right-0 h-80 w-80 rounded-full bg-accent-400 blur-3xl"></div>
            </div>
            <a href="{{ route('accueil') }}" class="relative flex items-center gap-2.5">
                <span class="flex h-10 w-10 items-center justify-center rounded-xl bg-white/15 backdrop-blur">
                    <x-lucide-heart-pulse class="h-6 w-6" />
                </span>
                <span class="font-display text-xl font-bold">MedLocator</span>
            </a>
            <div class="relative">
                <h2 class="font-display text-3xl font-bold leading-tight">La bonne information de santé, au bon moment.</h2>
                <p class="mt-4 max-w-md text-white/85">Disponibilité des lits en temps réel, géolocalisation des hôpitaux de Yaoundé et prise de rendez-vous simplifiée.</p>
                <div class="mt-8 flex items-center gap-6">
                    <div><p class="font-display text-2xl font-bold">24/7</p><p class="text-sm text-white/70">Accès permanent</p></div>
                    <div class="h-10 w-px bg-white/20"></div>
                    <div><p class="font-display text-2xl font-bold">Temps réel</p><p class="text-sm text-white/70">Données à jour</p></div>
                </div>
            </div>
            <p class="relative text-sm text-white/60">© {{ date('Y') }} MedLocator · Yaoundé, Cameroun</p>
        </div>

        {{-- Formulaire --}}
        <div class="flex items-center justify-center bg-brand-50 px-4 py-10 sm:px-6">
            <div class="w-full max-w-md">
                <a href="{{ route('accueil') }}" class="mb-8 flex items-center gap-2.5 lg:hidden">
                    <span class="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-600 text-white">
                        <x-lucide-heart-pulse class="h-6 w-6" />
                    </span>
                    <span class="font-display text-xl font-bold text-brand-800">MedLocator</span>
                </a>
                {{ $slot }}
            </div>
        </div>
    </div>
    @livewireScripts
</body>
</html>
