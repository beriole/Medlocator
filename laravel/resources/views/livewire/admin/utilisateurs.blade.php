<div>
    <x-page-header title="Utilisateurs" subtitle="Gérez les comptes patients, opérateurs et administrateurs." />

    <div class="card mb-5 p-3">
        <div class="grid gap-3 sm:grid-cols-3">
            <div class="relative sm:col-span-2">
                <x-lucide-search class="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-brand-400" />
                <input wire:model.live.debounce.300ms="search" type="search" placeholder="Nom, prénom, e-mail…" class="input pl-9">
            </div>
            <select wire:model.live="role" class="input">
                <option value="">Tous les rôles</option>
                <option value="patient">Patient</option>
                <option value="operateur">Opérateur</option>
                <option value="admin">Administrateur</option>
            </select>
        </div>
    </div>

    <div class="card overflow-hidden">
        <div class="overflow-x-auto">
            <table class="w-full text-sm">
                <thead>
                    <tr class="border-b border-brand-100 text-left text-xs uppercase tracking-wider text-brand-400">
                        <th class="px-4 py-3 font-semibold">Utilisateur</th>
                        <th class="px-4 py-3 font-semibold">Rôle</th>
                        <th class="px-4 py-3 font-semibold">État</th>
                        <th class="px-4 py-3 font-semibold">Inscrit</th>
                        <th class="px-4 py-3 text-right font-semibold">Actions</th>
                    </tr>
                </thead>
                <tbody class="divide-y divide-brand-50">
                    @foreach ($utilisateurs as $u)
                        <tr wire:key="user-{{ $u->id }}" class="hover:bg-brand-50/50">
                            <td class="px-4 py-3">
                                <div class="flex items-center gap-3">
                                    <span class="flex h-9 w-9 items-center justify-center rounded-full bg-brand-100 text-xs font-semibold text-brand-600">{{ $u->initiales }}</span>
                                    <div class="min-w-0">
                                        <p class="truncate font-medium text-brand-800">{{ $u->nom_complet }}</p>
                                        <p class="truncate text-xs text-brand-400">{{ $u->email }}</p>
                                    </div>
                                </div>
                            </td>
                            <td class="px-4 py-3"><span class="pill bg-brand-100 capitalize text-brand-600">{{ $u->role }}</span></td>
                            <td class="px-4 py-3">
                                <x-statut-pill :statut="$u->etat === 'actif' ? 'ok' : ($u->etat === 'inactif' ? 'warn' : 'full')" :label="ucfirst($u->etat)" />
                            </td>
                            <td class="px-4 py-3 text-brand-500">{{ $u->created_at->format('d/m/Y') }}</td>
                            <td class="px-4 py-3 text-right">
                                @if ($u->id !== auth()->id())
                                    <button wire:click="basculerBlocage({{ $u->id }})"
                                            wire:confirm="{{ $u->etat === 'bloque' ? 'Débloquer' : 'Bloquer' }} cet utilisateur ?"
                                            class="btn-ghost px-3 py-1.5 text-xs {{ $u->etat === 'bloque' ? 'text-dispo-ok hover:bg-dispo-ok-bg' : 'text-dispo-full hover:bg-dispo-full-bg' }}">
                                        {{ $u->etat === 'bloque' ? 'Débloquer' : 'Bloquer' }}
                                    </button>
                                @else
                                    <span class="text-xs text-brand-300">Vous</span>
                                @endif
                            </td>
                        </tr>
                    @endforeach
                </tbody>
            </table>
        </div>
    </div>
    <div class="mt-6">{{ $utilisateurs->links() }}</div>
</div>
