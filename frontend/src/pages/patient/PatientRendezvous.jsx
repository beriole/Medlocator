import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';
import { CalendarCheck, Stethoscope, Building2, XCircle, Trash2, FileText } from 'lucide-react';
import DashboardLayout from '../../components/layout/DashboardLayout';
import StatutPill from '../../components/shared/StatutPill';
import { Stagger, itemVariants } from '../../components/motion/Motion';
import { rendezvousApi, demandesApi } from '../../api/interactions.api';

function Rendezvous() {
  const qc = useQueryClient();
  const { data: rdvs = [], isLoading } = useQuery({ queryKey: ['rendezvous'], queryFn: rendezvousApi.list });

  const annuler = useMutation({
    mutationFn: (id) => rendezvousApi.annuler(id),
    onSuccess: () => { toast.success('Rendez-vous annulé'); qc.invalidateQueries({ queryKey: ['rendezvous'] }); },
    onError: (e) => toast.error(e.response?.data?.error || 'Erreur'),
  });

  if (isLoading) return <div className="h-24 shimmer rounded-2xl" />;
  if (rdvs.length === 0) return <p className="card p-8 text-center text-sm text-primary-500">Aucun rendez-vous pour l’instant.</p>;

  return (
    <Stagger className="space-y-3">
      {rdvs.map((r) => (
        <motion.div key={r.id} variants={itemVariants} className="card flex flex-wrap items-center justify-between gap-3 p-4">
          <div className="flex items-center gap-3">
            <span className="grid h-10 w-10 place-items-center rounded-2xl bg-primary-50 text-primary-600">
              <CalendarCheck className="h-5 w-5" aria-hidden="true" />
            </span>
            <div>
              <p className="font-semibold text-primary-800">{r.objet}</p>
              <p className="flex flex-wrap items-center gap-x-3 text-sm text-primary-600">
                <span className="inline-flex items-center gap-1"><Stethoscope className="h-3.5 w-3.5" aria-hidden="true" /> Dr {r.specialiste?.nom} · {r.specialiste?.specialite}</span>
                <span className="inline-flex items-center gap-1"><Building2 className="h-3.5 w-3.5" aria-hidden="true" /> {r.etablissement?.nom}</span>
              </p>
              <p className="text-xs text-primary-400">{format(new Date(r.dateRdv), "EEEE d MMMM yyyy 'à' HH:mm", { locale: fr })}</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <StatutPill statut={r.statut} />
            {(r.statut === 'en_attente' || r.statut === 'confirme') && (
              <button
                type="button"
                onClick={() => annuler.mutate(r.id)}
                className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-semibold text-status-plein transition-colors hover:bg-status-plein/10"
              >
                <XCircle className="h-3.5 w-3.5" aria-hidden="true" /> Annuler
              </button>
            )}
          </div>
        </motion.div>
      ))}
    </Stagger>
  );
}

function Demandes() {
  const qc = useQueryClient();
  const { data: demandes = [], isLoading } = useQuery({ queryKey: ['demandes'], queryFn: demandesApi.list });

  const remove = useMutation({
    mutationFn: (id) => demandesApi.remove(id),
    onSuccess: () => { toast.success('Demande supprimée'); qc.invalidateQueries({ queryKey: ['demandes'] }); },
    onError: (e) => toast.error(e.response?.data?.error || 'Erreur'),
  });

  if (isLoading) return <div className="h-24 shimmer rounded-2xl" />;
  if (demandes.length === 0) return <p className="card p-8 text-center text-sm text-primary-500">Aucune demande.</p>;

  return (
    <Stagger className="space-y-3">
      {demandes.map((d) => (
        <motion.div key={d.id} variants={itemVariants} className="card flex flex-wrap items-center justify-between gap-3 p-4">
          <div className="flex items-center gap-3">
            <span className="grid h-10 w-10 place-items-center rounded-2xl bg-primary-50 text-primary-600">
              <FileText className="h-5 w-5" aria-hidden="true" />
            </span>
            <div>
              <p className="font-semibold text-primary-800">{d.objet}</p>
              <p className="text-sm capitalize text-primary-600">{d.typeDemande}</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <StatutPill statut={d.statut} />
            {d.statut === 'en_attente' && (
              <button
                type="button"
                onClick={() => remove.mutate(d.id)}
                aria-label="Supprimer"
                className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-semibold text-status-plein transition-colors hover:bg-status-plein/10"
              >
                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" /> Supprimer
              </button>
            )}
          </div>
        </motion.div>
      ))}
    </Stagger>
  );
}

export default function PatientRendezvous() {
  return (
    <DashboardLayout title="Mes rendez-vous & demandes" subtitle="Suivez l’état de vos rendez-vous et demandes.">
      <h2 className="mb-4 text-lg font-semibold text-primary-800">Rendez-vous</h2>
      <Rendezvous />
      <h2 className="mb-4 mt-10 text-lg font-semibold text-primary-800">Demandes</h2>
      <Demandes />
    </DashboardLayout>
  );
}
