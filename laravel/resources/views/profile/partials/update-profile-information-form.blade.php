<section>
    <header>
        <h2 class="font-display text-lg font-semibold text-brand-800">Informations du profil</h2>
        <p class="mt-1 text-sm text-brand-500">Mettez à jour votre nom et votre adresse e-mail.</p>
    </header>

    <form id="send-verification" method="post" action="{{ route('verification.send') }}">
        @csrf
    </form>

    <form method="post" action="{{ route('profile.update') }}" class="mt-6 space-y-5">
        @csrf
        @method('patch')

        <div class="grid grid-cols-2 gap-4">
            <div>
                <label class="label" for="nom">Nom</label>
                <input id="nom" name="nom" type="text" class="input" value="{{ old('nom', $user->nom) }}" required autofocus autocomplete="family-name">
                <x-input-error class="mt-1" :messages="$errors->get('nom')" />
            </div>
            <div>
                <label class="label" for="prenom">Prénom</label>
                <input id="prenom" name="prenom" type="text" class="input" value="{{ old('prenom', $user->prenom) }}" autocomplete="given-name">
                <x-input-error class="mt-1" :messages="$errors->get('prenom')" />
            </div>
        </div>

        <div>
            <label class="label" for="telephone">Téléphone</label>
            <input id="telephone" name="telephone" type="tel" class="input" value="{{ old('telephone', $user->telephone) }}" autocomplete="tel">
            <x-input-error class="mt-1" :messages="$errors->get('telephone')" />
        </div>

        <div>
            <label class="label" for="email">Adresse e-mail</label>
            <input id="email" name="email" type="email" class="input" value="{{ old('email', $user->email) }}" required autocomplete="username">
            <x-input-error class="mt-1" :messages="$errors->get('email')" />
        </div>

        <div class="flex items-center gap-4">
            <button type="submit" class="btn-primary">Enregistrer</button>
            @if (session('status') === 'profile-updated')
                <p x-data="{ show: true }" x-show="show" x-transition x-init="setTimeout(() => show = false, 2000)" class="text-sm text-dispo-ok">Enregistré.</p>
            @endif
        </div>
    </form>
</section>
