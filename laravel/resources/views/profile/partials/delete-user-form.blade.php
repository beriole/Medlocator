<section class="space-y-6" x-data="{ confirm: @js($errors->userDeletion->isNotEmpty()) }">
    <header>
        <h2 class="font-display text-lg font-semibold text-dispo-full">Supprimer le compte</h2>
        <p class="mt-1 text-sm text-brand-500">Une fois votre compte supprimé, vos données seront définitivement effacées. Téléchargez au préalable ce que vous souhaitez conserver.</p>
    </header>

    <button type="button" @click="confirm = true" class="btn-danger">Supprimer mon compte</button>

    <div x-show="confirm" x-cloak class="fixed inset-0 z-50 flex items-center justify-center p-4">
        <div class="absolute inset-0 bg-brand-900/50 backdrop-blur-sm" @click="confirm = false"></div>
        <div x-show="confirm" x-transition class="relative w-full max-w-md rounded-2xl bg-white p-6 shadow-card-hover">
            <form method="post" action="{{ route('profile.destroy') }}">
                @csrf
                @method('delete')
                <h3 class="font-display text-xl font-bold text-brand-800">Confirmer la suppression</h3>
                <p class="mt-1 text-sm text-brand-500">Saisissez votre mot de passe pour confirmer la suppression définitive de votre compte.</p>
                <div class="mt-5">
                    <label class="label" for="password">Mot de passe</label>
                    <input id="password" name="password" type="password" class="input" placeholder="Votre mot de passe">
                    <x-input-error :messages="$errors->userDeletion->get('password')" class="mt-1" />
                </div>
                <div class="mt-6 flex justify-end gap-2">
                    <button type="button" @click="confirm = false" class="btn-outline">Annuler</button>
                    <button type="submit" class="btn-danger">Supprimer définitivement</button>
                </div>
            </form>
        </div>
    </div>
</section>
