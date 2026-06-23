<x-guest-layout>
    <div class="mb-6">
        <h1 class="font-display text-2xl font-bold text-brand-800">Connexion</h1>
        <p class="mt-1 text-sm text-brand-500">Accédez à votre espace MedLocator.</p>
    </div>

    @if (session('status'))
        <div class="mb-4 rounded-xl border border-dispo-ok-bg bg-dispo-ok-bg px-4 py-3 text-sm font-medium text-dispo-ok">
            {{ session('status') }}
        </div>
    @endif

    <form method="POST" action="{{ route('login') }}">
        @csrf

        <div>
            <label class="label" for="email">Adresse e-mail</label>
            <input id="email" name="email" type="email" value="{{ old('email') }}" required autofocus autocomplete="username" class="input">
            <x-input-error :messages="$errors->get('email')" class="mt-1" />
        </div>

        <div class="mt-4">
            <label class="label" for="password">Mot de passe</label>
            <input id="password" name="password" type="password" required autocomplete="current-password" class="input">
            <x-input-error :messages="$errors->get('password')" class="mt-1" />
        </div>

        <div class="mt-4 flex items-center justify-between">
            <label for="remember_me" class="inline-flex items-center gap-2">
                <input id="remember_me" type="checkbox" name="remember" class="rounded border-brand-300 text-brand-600 focus:ring-brand-500">
                <span class="text-sm text-brand-600">Se souvenir de moi</span>
            </label>
            @if (Route::has('password.request'))
                <a href="{{ route('password.request') }}" class="text-sm font-medium text-brand-600 hover:text-brand-700">Mot de passe oublié ?</a>
            @endif
        </div>

        <button type="submit" class="btn-primary mt-6 w-full">Se connecter</button>

        <p class="mt-5 text-center text-sm text-brand-500">
            Pas encore de compte ?
            <a href="{{ route('register') }}" class="font-semibold text-brand-600 hover:text-brand-700">Créer un compte</a>
        </p>
    </form>

    <div class="mt-6 rounded-xl border border-brand-100 bg-white p-4 text-xs text-brand-500">
        <p class="font-semibold text-brand-700">Comptes de démonstration</p>
        <p class="mt-1">Admin : admin@medlocator.cm / Admin@123</p>
        <p>Patient : patient@medlocator.cm / Patient@123</p>
        <p>Opérateur : operateur@medlocator.cm / Operateur@123</p>
    </div>
</x-guest-layout>
