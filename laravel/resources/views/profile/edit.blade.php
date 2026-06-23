<x-layouts.app title="Mon profil">
    <div class="mx-auto max-w-2xl space-y-6">
        <div class="card p-6 sm:p-8">
            @include('profile.partials.update-profile-information-form')
        </div>
        <div class="card p-6 sm:p-8">
            @include('profile.partials.update-password-form')
        </div>
        <div class="card border-dispo-full-bg p-6 sm:p-8">
            @include('profile.partials.delete-user-form')
        </div>
    </div>
</x-layouts.app>
