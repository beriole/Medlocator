import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { Search, Building2, MapPin, BedDouble, Stethoscope, ArrowRight } from 'lucide-react';
import DashboardLayout from '../../components/layout/DashboardLayout';
import { Stagger, HoverCard } from '../../components/motion/Motion';
import { etablissementsApi } from '../../api/hopital.api';

export default function PatientEtablissements() {
  const [q, setQ] = useState('');
  const { data: etabs = [], isLoading } = useQuery({
    queryKey: ['etablissements', { q }],
    queryFn: () => etablissementsApi.list(q ? { q } : undefined),
  });

  return (
    <DashboardLayout title="Établissements" subtitle="Trouvez un hôpital et consultez ses disponibilités.">
      <div className="relative mb-6 max-w-md">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-primary-400" aria-hidden="true" />
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Rechercher un établissement…"
          aria-label="Rechercher un établissement"
          className="w-full rounded-xl border-line bg-surface py-2.5 pl-10 pr-3 text-primary-800 shadow-sm focus:border-accent focus:ring-accent"
        />
      </div>

      {isLoading ? (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 4 }).map((_, i) => <div key={i} className="h-40 shimmer rounded-2xl" />)}
        </div>
      ) : etabs.length === 0 ? (
        <div className="card p-12 text-center text-primary-600">Aucun établissement trouvé.</div>
      ) : (
        <Stagger className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {etabs.map((e) => (
            <Link key={e.id} to={`/patient/etablissements/${e.id}`} className="block">
              <HoverCard className="card group h-full p-5">
                <div className="mb-3 flex items-center gap-3">
                  <span className="grid h-11 w-11 place-items-center rounded-2xl bg-primary-50 text-primary-600 transition-colors group-hover:bg-teal-gradient group-hover:text-white">
                    <Building2 className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <div>
                    <h3 className="font-semibold text-primary-800">{e.nom}</h3>
                    <p className="flex items-center gap-1 text-xs text-primary-500">
                      <MapPin className="h-3 w-3" aria-hidden="true" /> {e.quartier || e.adresse}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-4 text-sm text-primary-600">
                  <span className="inline-flex items-center gap-1"><BedDouble className="h-4 w-4" aria-hidden="true" /> {e._count?.services ?? 0} services</span>
                  <span className="inline-flex items-center gap-1"><Stethoscope className="h-4 w-4" aria-hidden="true" /> {e._count?.specialistes ?? 0}</span>
                </div>
                <span className="mt-3 inline-flex items-center gap-1 text-sm font-medium text-accent">
                  Voir les disponibilités <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" aria-hidden="true" />
                </span>
              </HoverCard>
            </Link>
          ))}
        </Stagger>
      )}
    </DashboardLayout>
  );
}
