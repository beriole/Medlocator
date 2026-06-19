import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';
import { CalendarCheck, Check, X, FileText, User } from 'lucide-react';
import DashboardLayout from '../../components/layout/DashboardLayout';
import StatutPill from '../../components/shared/StatutPill';
import { Stagger, itemVariants } from '../../components/motion/Motion';
import { rendezvousApi, demandesApi } from '../../api/interactions.api';

function RendezvousList() {
  const qc = useQueryClient();
  const { data: rdvs = [], isLoading } = useQuery({ queryKey: ['rendezvous'], queryFn: rendezvousApi.list });
  const setStatut = useMutation({
    mutationFn: ({ id, statut }) => rendezvousApi.setStatut(id, statut),
    onSuccess: () => { toast.success('Rendez-vous mis à jour'); qc.invalidateQueries({ queryKey: ['rendezvous'] }); },
    onError: (e) => toast.error(e.response?.data?.error || 'Erreur'),
  });

  if (isLoading) return <div className="h-24 shimmer rounded-2xl" />;
  if (rdvs.length === 0) return <p className="card p-8 text-center text-sm text-primary-500">Aucun rendez-vous.</p>;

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
                <span className="inline-flex items-center gap-1"><User className="h-3.5 w-3.5" aria-hidden="true" /> {r.patient?.utilisateur?.nom} {r.patient?.utilisateur?.telephone ? `· ${r.patient.utilisateur.telephone}` : ''}</span>
                <span>Dr {r.specialiste?.nom}</span>
              </p>
              <p className="text-xs text-primary-400">{format(new Date(r.dateRdv), "d MMM yyyy 'à' HH:mm", { locale: fr })}</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <StatutPill statut={r.statut} />
            {r.statut === 'en_attente' && (
              <>
                <button type="button" onClick={() => setStatut.mutate({ id: r.id, statut: 'confirme' })} className="inline-flex items-center gap-1 rounded-lg bg-status-dispo px-2.5 py-1.5 text-xs font-semibold text-white transition-all hover:opacity-90">
                  <Check className="h-3.5 w-3.5" aria-hidden="true" /> Confirmer
                </button>
                <button type="button" onClick={() => setStatut.mutate({ id: r.id, statut: 'annule' })} className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-semibold text-status-plein transition-colors hover:bg-status-plein/10">
                  <X className="h-3.5 w-3.5" aria-hidden="true" /> Refuser
                </button>
              </>
            )}
          </div>
        </motion.div>
      ))}
    </Stagger>
  );
}

function DemandesList() {
  const qc = useQueryClient();
  const { data: demandes = [], isLoading } = useQuery({ queryKey: ['demandes'], queryFn: demandesApi.list });
  const update = useMutation({
    mutationFn: ({ id, statut }) => demandesApi.update(id, statut),
    onSuccess: () => { toast.success('Demande traitée'); qc.invalidateQueries({ queryKey: ['demandes'] }); },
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
              <p className="text-sm text-primary-600">
                <span className="capitalize">{d.typeDemande}</span> · {d.patient?.utilisateur?.nom}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <StatutPill statut={d.statut} />
            {(d.statut === 'en_attente' || d.statut === 'en_cours') && (
              <>
                <button type="button" onClick={() => update.mutate({ id: d.id, statut: 'validee' })} className="inline-flex items-center gap-1 rounded-lg bg-status-dispo px-2.5 py-1.5 text-xs font-semibold text-white transition-all hover:opacity-90">
                  <Check className="h-3.5 w-3.5" aria-hidden="true" /> Valider
                </button>
                <button type="button" onClick={() => update.mutate({ id: d.id, statut: 'rejetee' })} className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-semibold text-status-plein transition-colors hover:bg-status-plein/10">
                  <X className="h-3.5 w-3.5" aria-hidden="true" /> Rejeter
                </button>
              </>
            )}
          </div>
        </motion.div>
      ))}
    </Stagger>
  );
}

export default function OperateurDemandes() {
  return (
    <DashboardLayout title="Demandes & rendez-vous" subtitle="Validez les rendez-vous et demandes de vos patients.">
      <h2 className="mb-4 text-lg font-semibold text-primary-800">Rendez-vous</h2>
      <RendezvousList />
      <h2 className="mb-4 mt-10 text-lg font-semibold text-primary-800">Demandes</h2>
      <DemandesList />
    </DashboardLayout>
  );
}
