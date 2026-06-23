<div>
    <x-page-header title="Mes paiements" subtitle="Historique de vos paiements (boosts, etc.)." />

    <div class="mb-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <x-stat-card label="Total payé" :value="number_format($total, 0, ',', ' ').' XAF'" icon="wallet" tone="ok" />
        <x-stat-card label="Transactions" :value="$paiements->total()" icon="receipt" tone="brand" />
    </div>

    <x-paiements-table :paiements="$paiements" />

    <div class="mt-6">{{ $paiements->links() }}</div>
</div>
