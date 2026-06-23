<div>
    <x-page-header title="Paiements" subtitle="Suivi des transactions de la plateforme.">
        <x-slot:actions>
            <select wire:model.live="statut" class="input max-w-[180px] py-2 text-sm">
                <option value="">Tous les statuts</option>
                <option value="valide">Validés</option>
                <option value="en_attente">En attente</option>
                <option value="echoue">Échoués</option>
                <option value="rembourse">Remboursés</option>
            </select>
        </x-slot:actions>
    </x-page-header>

    <div class="mb-5 grid gap-4 sm:grid-cols-3">
        <x-stat-card label="Revenus validés" :value="number_format($totalValide, 0, ',', ' ').' XAF'" icon="wallet" tone="ok" />
        <x-stat-card label="Transactions" :value="$nbTransactions" icon="receipt" tone="brand" />
    </div>

    <x-paiements-table :paiements="$paiements" :show-user="true" />

    <div class="mt-6">{{ $paiements->links() }}</div>
</div>
