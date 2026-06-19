import { useMemo, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Crosshair, Loader2, BedDouble } from 'lucide-react';
import HospitalMap from './HospitalMap';
import LitsBadge from '../shared/LitsBadge';
import { carteApi } from '../../api/hopital.api';
import { useGeoloc, distanceKm } from '../../hooks/useGeoloc';

export default function CarteView({ detailPath }) {
  const [avecLits, setAvecLits] = useState(false);
  const { position, error, loading, locate } = useGeoloc();

  const { data: etabs = [], isLoading } = useQuery({
    queryKey: ['carte'],
    queryFn: carteApi.etablissements,
    refetchInterval: 20000, // la disponibilité évolue
  });

  const liste = useMemo(() => {
    let l = etabs;
    if (avecLits) l = l.filter((e) => e.litsDisponibles > 0);
    if (position) {
      l = [...l].sort(
        (a, b) =>
          distanceKm(position, { lat: a.latitude, lng: a.longitude }) -
          distanceKm(position, { lat: b.latitude, lng: b.longitude })
      );
    }
    return l;
  }, [etabs, avecLits, position]);

  return (
    <div>
      <div className="mb-4 flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={locate}
          className="inline-flex items-center gap-2 rounded-xl bg-accent px-4 py-2 text-sm font-semibold text-white shadow-soft transition-all hover:shadow-glow"
        >
          {loading ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : <Crosshair className="h-4 w-4" aria-hidden="true" />}
          Me localiser
        </button>
        <label className="inline-flex cursor-pointer items-center gap-2 text-sm font-medium text-primary-700">
          <input type="checkbox" checked={avecLits} onChange={(e) => setAvecLits(e.target.checked)} className="rounded border-line text-accent focus:ring-accent" />
          Uniquement avec lits disponibles
        </label>
        {error && <span className="text-sm text-status-plein">{error}</span>}
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        {/* Liste */}
        <div className="order-2 max-h-[70vh] space-y-3 overflow-y-auto lg:order-1">
          {isLoading ? (
            Array.from({ length: 4 }).map((_, i) => <div key={i} className="h-24 shimmer rounded-2xl" />)
          ) : liste.length === 0 ? (
            <p className="card p-6 text-center text-sm text-primary-500">Aucun établissement.</p>
          ) : (
            liste.map((e) => {
              const dist = position ? distanceKm(position, { lat: e.latitude, lng: e.longitude }) : null;
              return (
                <div key={e.id} className="card p-4">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="font-semibold text-primary-800">{e.nom}</p>
                      <p className="text-xs text-primary-500">
                        {e.quartier || e.adresse}
                        {dist != null && ` · ${dist.toFixed(1)} km`}
                      </p>
                    </div>
                    <LitsBadge disponibles={e.litsDisponibles} total={e.litsTotal} />
                  </div>
                  <p className="mt-2 inline-flex items-center gap-1 text-xs text-primary-500">
                    <BedDouble className="h-3.5 w-3.5" aria-hidden="true" /> {e.servicesCount} services · {e.specialistesCount} spécialistes
                  </p>
                </div>
              );
            })
          )}
        </div>

        {/* Carte */}
        <div className="order-1 h-[70vh] overflow-hidden rounded-2xl shadow-soft ring-1 ring-line lg:order-2 lg:col-span-2">
          <HospitalMap etablissements={liste} userPos={position} detailPath={detailPath} />
        </div>
      </div>
    </div>
  );
}
