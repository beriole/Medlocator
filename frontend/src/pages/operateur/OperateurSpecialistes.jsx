import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';
import { Plus, Trash2, Stethoscope, Loader2 } from 'lucide-react';
import DashboardLayout from '../../components/layout/DashboardLayout';
import Modal from '../../components/ui/Modal';
import Field, { inputClass } from '../../components/ui/Field';
import { Stagger, itemVariants } from '../../components/motion/Motion';
import { specialistesApi } from '../../api/hopital.api';
import { useAuthStore } from '../../stores/authStore';

const STATUTS = [
  { v: 'disponible', label: 'Disponible', c: 'bg-status-dispo/10 text-status-dispo' },
  { v: 'en_consultation', label: 'En consultation', c: 'bg-accent/10 text-accent' },
  { v: 'indisponible', label: 'Indisponible', c: 'bg-status-tendu/10 text-status-tendu' },
  { v: 'conge', label: 'En congé', c: 'bg-muted text-primary-500' },
];

function AddModal({ open, onClose, etablissementId }) {
  const qc = useQueryClient();
  const { register, handleSubmit, reset, formState: { errors } } = useForm();
  const create = useMutation({
    mutationFn: (body) => specialistesApi.create({ ...body, etablissementId }),
    onSuccess: () => {
      toast.success('Spécialiste ajouté');
      qc.invalidateQueries({ queryKey: ['specialistes', etablissementId] });
      reset();
      onClose();
    },
    onError: (e) => toast.error(e.response?.data?.error || 'Échec de l’ajout'),
  });

  return (
    <Modal open={open} onClose={onClose} title="Ajouter un spécialiste">
      <form onSubmit={handleSubmit((d) => create.mutate(d))} className="space-y-4">
        <div className="grid grid-cols-2 gap-3">
          <Field label="Nom" id="nom" required error={errors.nom && 'Requis'}>
            <input id="nom" className={inputClass} {...register('nom', { required: true })} />
          </Field>
          <Field label="Prénom" id="prenom">
            <input id="prenom" className={inputClass} {...register('prenom')} />
          </Field>
        </div>
        <Field label="Spécialité" id="specialite" required error={errors.specialite && 'Requis'}>
          <input id="specialite" placeholder="Cardiologie, Pédiatrie…" className={inputClass} {...register('specialite', { required: true })} />
        </Field>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Email" id="email">
            <input id="email" type="email" className={inputClass} {...register('email')} />
          </Field>
          <Field label="Téléphone" id="telephone">
            <input id="telephone" type="tel" className={inputClass} {...register('telephone')} />
          </Field>
        </div>
        <button
          type="submit"
          disabled={create.isPending}
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-accent px-4 py-2.5 font-semibold text-white shadow-soft transition-all hover:shadow-glow disabled:opacity-50"
        >
          {create.isPending && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
          Ajouter
        </button>
      </form>
    </Modal>
  );
}

function SpecialisteCard({ sp, etablissementId }) {
  const qc = useQueryClient();
  const invalidate = () => qc.invalidateQueries({ queryKey: ['specialistes', etablissementId] });

  const setStatut = useMutation({
    mutationFn: (statut) => specialistesApi.setStatut(sp.id, statut),
    onSuccess: invalidate,
    onError: (e) => toast.error(e.response?.data?.error || 'Erreur'),
  });
  const remove = useMutation({
    mutationFn: () => specialistesApi.remove(sp.id),
    onSuccess: () => { toast.success('Spécialiste désactivé'); invalidate(); },
    onError: (e) => toast.error(e.response?.data?.error || 'Erreur'),
  });

  return (
    <motion.div variants={itemVariants} className="card p-5">
      <div className="flex items-start justify-between">
        <div className="flex items-center gap-3">
          <span className="grid h-11 w-11 place-items-center rounded-2xl bg-primary-50 text-primary-600">
            <Stethoscope className="h-5 w-5" aria-hidden="true" />
          </span>
          <div>
            <h3 className="font-semibold text-primary-800">
              Dr {sp.nom} {sp.prenom || ''}
            </h3>
            <p className="text-sm text-primary-600">{sp.specialite}</p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => remove.mutate()}
          aria-label="Désactiver"
          className="grid h-8 w-8 place-items-center rounded-lg text-status-plein transition-colors hover:bg-status-plein/10"
        >
          <Trash2 className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>

      <div className="mt-4">
        <label htmlFor={`statut-${sp.id}`} className="mb-1 block text-xs font-semibold uppercase tracking-wide text-primary-500">
          Statut
        </label>
        <select
          id={`statut-${sp.id}`}
          value={sp.statut}
          onChange={(e) => setStatut.mutate(e.target.value)}
          className={inputClass}
        >
          {STATUTS.map((s) => (
            <option key={s.v} value={s.v}>{s.label}</option>
          ))}
        </select>
      </div>
    </motion.div>
  );
}

export default function OperateurSpecialistes() {
  const etablissementId = useAuthStore((s) => s.user?.etablissementId);
  const [open, setOpen] = useState(false);

  const { data: specialistes = [], isLoading } = useQuery({
    queryKey: ['specialistes', etablissementId],
    queryFn: () => specialistesApi.list({ etablissementId }),
    enabled: !!etablissementId,
  });

  return (
    <DashboardLayout title="Spécialistes" subtitle="Gérez les médecins de votre établissement.">
      <div className="mb-6 flex justify-end">
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="inline-flex items-center gap-2 rounded-xl bg-accent px-4 py-2.5 text-sm font-semibold text-white shadow-soft transition-all hover:shadow-glow"
        >
          <Plus className="h-4 w-4" aria-hidden="true" /> Ajouter un spécialiste
        </button>
      </div>

      {isLoading ? (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 3 }).map((_, i) => <div key={i} className="h-40 shimmer rounded-2xl" />)}
        </div>
      ) : specialistes.length === 0 ? (
        <div className="card flex flex-col items-center gap-2 p-12 text-center">
          <Stethoscope className="h-8 w-8 text-primary-400" aria-hidden="true" />
          <p className="text-primary-600">Aucun spécialiste. Ajoutez-en un pour commencer.</p>
        </div>
      ) : (
        <Stagger className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {specialistes.map((sp) => (
            <SpecialisteCard key={sp.id} sp={sp} etablissementId={etablissementId} />
          ))}
        </Stagger>
      )}

      <AddModal open={open} onClose={() => setOpen(false)} etablissementId={etablissementId} />
    </DashboardLayout>
  );
}
