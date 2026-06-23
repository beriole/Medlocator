<div>
    <x-page-header title="Carte des hôpitaux" subtitle="Localisez les établissements proches et leur disponibilité.">
        <x-slot:actions>
            @foreach (['' => 'Tous', 'hopital' => 'Hôpitaux', 'clinique' => 'Cliniques', 'centre_sante' => 'Centres', 'urgences' => 'Urgences'] as $val => $lib)
                <a href="{{ route('patient.carte', array_filter(['type' => $val])) }}"
                   class="rounded-lg px-3 py-1.5 text-sm font-medium transition {{ $type === $val ? 'bg-brand-600 text-white' : 'bg-white text-brand-600 hover:bg-brand-100' }}">{{ $lib }}</a>
            @endforeach
        </x-slot:actions>
    </x-page-header>

    <div class="flex flex-wrap items-center gap-4 rounded-xl border border-brand-100 bg-white px-4 py-2.5 text-sm">
        <span class="font-medium text-brand-600">Légende :</span>
        <span class="flex items-center gap-1.5"><span class="h-3 w-3 rounded-full bg-dispo-ok"></span> Disponible</span>
        <span class="flex items-center gap-1.5"><span class="h-3 w-3 rounded-full bg-dispo-warn"></span> Tendu</span>
        <span class="flex items-center gap-1.5"><span class="h-3 w-3 rounded-full bg-dispo-full"></span> Complet</span>
    </div>

    <div class="mt-4" wire:key="patient-map-{{ $type }}">
        <x-hospital-map :etablissements="$etablissements" height="72vh" />
    </div>
</div>
