import { useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';
import { Save, Loader2, Wifi, BedDouble } from 'lucide-react';
import DashboardLayout from '../../components/layout/DashboardLayout';
import Stepper from '../../components/ui/Stepper';
import LitsBadge from '../../components/shared/LitsBadge';
import AnimatedNumber from '../../components/motion/AnimatedNumber';
import { Stagger, itemVariants } from '../../components/motion/Motion';
import { servicesApi, etablissementsApi } from '../../api/hopital.api';
import { useDisponibilite } from '../../hooks/useDisponibilite';
import { useAuthStore } from '../../stores/authStore';

function ServiceCard({ service, etablissementId }) {
  const qc = useQueryClient();
  const [lits, setLits] = useState({
    litsDisponibles: service.litsDisponibles,
    litsOccupes: service.litsOccupes,
    litsMaintenance: service.litsMaintenance,
  });

  // Resynchronise si une mise à jour temps réel arrive d'ailleurs.
  useEffect(() => {
    setLits({
      litsDisponibles: service.litsDisponibles,
      litsOccupes: service.litsOccupes,
      litsMaintenance: service.litsMaintenance,
    });
  }, [service.litsDisponibles, service.litsOccupes, service.litsMaintenance]);

  const total = lits.litsDisponibles + lits.litsOccupes + lits.litsMaintenance;
  const dirty =
    lits.litsDisponibles !== service.litsDisponibles ||
    lits.litsOccupes !== service.litsOccupes ||
    lits.litsMaintenance !== service.litsMaintenance;

  const save = useMutation({
    mutationFn: () => servicesApi.setDisponibilite(service.id, lits),
    onSuccess: (updated) => {
      toast.success(`${service.nom} mis à jour`);
      qc.setQueryData(['services', etablissementId], (old) =>
        old?.map((s) => (s.id === updated.id ? { ...s, ...updated } : s))
      );
    },
    onError: (e) => toast.error(e.response?.data?.error || 'Échec de la mise à jour'),
  });

  return (
    <motion.div variants={itemVariants} className="card p-5">
      <div className="mb-4 flex items-start justify-between">
        <div>
          <h3 className="font-semibold text-primary-800">{service.nom}</h3>
          <p className="text-xs uppercase tracking-wide text-primary-500">{service.typeService.replace('_', ' ')}</p>
        </div>
        <LitsBadge disponibles={lits.litsDisponibles} total={total} />
      </div>

      <div className="mb-4 flex items-end gap-2">
        <span className="text-4xl font-bold text-primary-800">
          <AnimatedNumber value={lits.litsDisponibles} />
        </span>
        <span className="mb-1 text-sm text-primary-500">/ {total} lits</span>
      </div>

      <div className="grid grid-cols-3 gap-2">
        <Stepper label="Dispo." tone="dispo" value={lits.litsDisponibles} onChange={(v) => setLits((s) => ({ ...s, litsDisponibles: v }))} />
        <Stepper label="Occupés" tone="tendu" value={lits.litsOccupes} onChange={(v) => setLits((s) => ({ ...s, litsOccupes: v }))} />
        <Stepper label="Mainten." tone="plein" value={lits.litsMaintenance} onChange={(v) => setLits((s) => ({ ...s, litsMaintenance: v }))} />
      </div>

      <button
        type="button"
        onClick={() => save.mutate()}
        disabled={!dirty || save.isPending}
        className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl bg-accent px-4 py-2.5 text-sm font-semibold text-white shadow-soft transition-all hover:shadow-glow active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-40"
      >
        {save.isPending ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : <Save className="h-4 w-4" aria-hidden="true" />}
        {dirty ? 'Enregistrer' : 'À jour'}
      </button>
    </motion.div>
  );
}

export default function OperateurLits() {
  const etablissementId = useAuthStore((s) => s.user?.etablissementId);
  const { connected } = useDisponibilite(etablissementId); // synchro temps réel

  const { data: services = [], isLoading } = useQuery({
    queryKey: ['services', etablissementId],
    queryFn: () => etablissementsApi.services(etablissementId),
    enabled: !!etablissementId,
  });

  return (
    <DashboardLayout title="Gestion des lits" subtitle="Mettez à jour la disponibilité — diffusée en temps réel aux patients.">
      <div
        className={`mb-6 inline-flex items-center gap-2 rounded-full px-3 py-1 text-xs font-semibold ${
          connected ? 'bg-status-dispo/10 text-status-dispo' : 'bg-status-tendu/10 text-status-tendu'
        }`}
      >
        <Wifi className="h-3.5 w-3.5" aria-hidden="true" />
        {connected ? 'Temps réel connecté' : 'Temps réel : connexion…'}
      </div>

      {isLoading ? (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 3 }).map((_, i) => <div key={i} className="h-72 shimmer rounded-2xl" />)}
        </div>
      ) : services.length === 0 ? (
        <div className="card flex flex-col items-center gap-2 p-12 text-center">
          <BedDouble className="h-8 w-8 text-primary-400" aria-hidden="true" />
          <p className="text-primary-600">Aucun service enregistré pour votre établissement.</p>
        </div>
      ) : (
        <Stagger className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {services.map((s) => (
            <ServiceCard key={s.id} service={s} etablissementId={etablissementId} />
          ))}
        </Stagger>
      )}
    </DashboardLayout>
  );
}
