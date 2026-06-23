<section>
    <header>
        <h2 class="font-display text-lg font-semibold text-brand-800">Mot de passe</h2>
        <p class="mt-1 text-sm text-brand-500">Utilisez un mot de passe long et unique pour sécuriser votre compte.</p>
    </header>

    <form method="post" action="{{ route('password.update') }}" class="mt-6 space-y-5">
        @csrf
        @method('put')

        <div>
            <label class="label" for="update_password_current_password">Mot de passe actuel</label>
            <input id="update_password_current_password" name="current_password" type="password" class="input" autocomplete="current-password">
            <x-input-error :messages="$errors->updatePassword->get('current_password')" class="mt-1" />
        </div>

        <div>
            <label class="label" for="update_password_password">Nouveau mot de passe</label>
            <input id="update_password_password" name="password" type="password" class="input" autocomplete="new-password">
            <x-input-error :messages="$errors->updatePassword->get('password')" class="mt-1" />
        </div>

        <div>
            <label class="label" for="update_password_password_confirmation">Confirmer le mot de passe</label>
            <input id="update_password_password_confirmation" name="password_confirmation" type="password" class="input" autocomplete="new-password">
            <x-input-error :messages="$errors->updatePassword->get('password_confirmation')" class="mt-1" />
        </div>

        <div class="flex items-center gap-4">
            <button type="submit" class="btn-primary">Enregistrer</button>
            @if (session('status') === 'password-updated')
                <p x-data="{ show: true }" x-show="show" x-transition x-init="setTimeout(() => show = false, 2000)" class="text-sm text-dispo-ok">Enregistré.</p>
            @endif
        </div>
    </form>
</section>
