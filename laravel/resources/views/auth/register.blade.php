<x-guest-layout>
    <div class="mb-6">
        <h1 class="font-display text-2xl font-bold text-brand-800">Créer un compte</h1>
        <p class="mt-1 text-sm text-brand-500">Rejoignez MedLocator en quelques secondes.</p>
    </div>

    <form method="POST" action="{{ route('register') }}" x-data="{ role: '{{ old('role', 'patient') }}' }">
        @csrf

        {{-- Choix du rôle --}}
        <div class="mb-5 grid grid-cols-2 gap-3">
            <label class="cursor-pointer">
                <input type="radio" name="role" value="patient" x-model="role" class="peer sr-only">
                <div class="flex flex-col items-center gap-1.5 rounded-xl border-2 border-brand-100 bg-white p-4 text-center transition peer-checked:border-brand-600 peer-checked:bg-brand-50">
                    <x-lucide-user class="h-6 w-6 text-brand-600" />
                    <span class="text-sm font-semibold text-brand-800">Patient</span>
                </div>
            </label>
            <label class="cursor-pointer">
                <input type="radio" name="role" value="operateur" x-model="role" class="peer sr-only">
                <div class="flex flex-col items-center gap-1.5 rounded-xl border-2 border-brand-100 bg-white p-4 text-center transition peer-checked:border-brand-600 peer-checked:bg-brand-50">
                    <x-lucide-hospital class="h-6 w-6 text-brand-600" />
                    <span class="text-sm font-semibold text-brand-800">Opérateur de santé</span>
                </div>
            </label>
        </div>

        <div class="grid grid-cols-2 gap-3">
            <div>
                <label class="label" for="nom">Nom</label>
                <input id="nom" name="nom" type="text" value="{{ old('nom') }}" required autofocus autocomplete="family-name" class="input">
                <x-input-error :messages="$errors->get('nom')" class="mt-1" />
            </div>
            <div>
                <label class="label" for="prenom">Prénom</label>
                <input id="prenom" name="prenom" type="text" value="{{ old('prenom') }}" autocomplete="given-name" class="input">
                <x-input-error :messages="$errors->get('prenom')" class="mt-1" />
            </div>
        </div>

        <div class="mt-4">
            <label class="label" for="email">Adresse e-mail</label>
            <input id="email" name="email" type="email" value="{{ old('email') }}" required autocomplete="username" class="input">
            <x-input-error :messages="$errors->get('email')" class="mt-1" />
        </div>

        <div class="mt-4">
            <label class="label" for="telephone">Téléphone <span class="text-brand-400">(optionnel)</span></label>
            <input id="telephone" name="telephone" type="tel" value="{{ old('telephone') }}" autocomplete="tel" class="input" placeholder="+237 6XX XX XX XX">
            <x-input-error :messages="$errors->get('telephone')" class="mt-1" />
        </div>

        {{-- Établissement (opérateur uniquement) --}}
        <div class="mt-4" x-show="role === 'operateur'" x-cloak x-transition>
            <label class="label" for="etablissement_id">Établissement</label>
            <select id="etablissement_id" name="etablissement_id" class="input">
                <option value="">— Sélectionnez votre établissement —</option>
                @foreach ($etablissements as $etab)
                    <option value="{{ $etab->id }}" @selected(old('etablissement_id') == $etab->id)>{{ $etab->nom }}</option>
                @endforeach
            </select>
            <p class="mt-1 text-xs text-brand-400">Votre compte sera activé après validation par un administrateur.</p>
            <x-input-error :messages="$errors->get('etablissement_id')" class="mt-1" />
        </div>

        <div class="mt-4">
            <label class="label" for="password">Mot de passe</label>
            <input id="password" name="password" type="password" required autocomplete="new-password" class="input">
            <x-input-error :messages="$errors->get('password')" class="mt-1" />
        </div>

        <div class="mt-4">
            <label class="label" for="password_confirmation">Confirmer le mot de passe</label>
            <input id="password_confirmation" name="password_confirmation" type="password" required autocomplete="new-password" class="input">
            <x-input-error :messages="$errors->get('password_confirmation')" class="mt-1" />
        </div>

        <button type="submit" class="btn-primary mt-6 w-full">Créer mon compte</button>

        <p class="mt-5 text-center text-sm text-brand-500">
            Déjà inscrit ?
            <a href="{{ route('login') }}" class="font-semibold text-brand-600 hover:text-brand-700">Se connecter</a>
        </p>
    </form>
</x-guest-layout>
