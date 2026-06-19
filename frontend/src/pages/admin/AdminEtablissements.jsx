import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';
import { Plus, Building2, Pencil, Ban, Loader2, MapPin } from 'lucide-react';
import DashboardLayout from '../../components/layout/DashboardLayout';
import Modal from '../../components/ui/Modal';
import Field, { inputClass } from '../../components/ui/Field';
import { Stagger, itemVariants } from '../../components/motion/Motion';
import { etablissementsApi } from '../../api/hopital.api';

const TYPES = [
  { v: 'hopital', label: 'Hôpital' },
  { v: 'clinique', label: 'Clinique' },
  { v: 'centre_sante', label: 'Centre de santé' },
  { v: 'urgences', label: 'Urgences' },
];
const ETAT_BADGE = {
  actif: 'bg-status-dispo/10 text-status-dispo',
  suspendu: 'bg-status-tendu/10 text-status-tendu',
  ferme: 'bg-status-plein/10 text-status-plein',
};

function EtabModal({ open, onClose, initial }) {
  const qc = useQueryClient();
  const editing = !!initial?.id;
  const { register, handleSubmit, formState: { errors } } = useForm({
    defaultValues: initial || { type: 'hopital' },
  });

  const mutation = useMutation({
    mutationFn: (body) => (editing ? etablissementsApi.update(initial.id, body) : etablissementsApi.create(body)),
    onSuccess: () => {
      toast.success(editing ? 'Établissement mis à jour' : 'Établissement créé');
      qc.invalidateQueries({ queryKey: ['admin', 'etablissements'] });
      onClose();
    },
    onError: (e) => toast.error(e.response?.data?.details?.[0]?.message || e.response?.data?.error || 'Erreur'),
  });

  return (
    <Modal open={open} onClose={onClose} title={editing ? 'Modifier l’établissement' : 'Nouvel établissement'}>
      <form onSubmit={handleSubmit((d) => mutation.mutate(d))} className="space-y-4">
        <Field label="Nom" id="nom" required error={errors.nom && 'Requis'}>
          <input id="nom" className={inputClass} {...register('nom', { required: true })} />
        </Field>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Type" id="type" required>
            <select id="type" className={inputClass} {...register('type')}>
              {TYPES.map((t) => <option key={t.v} value={t.v}>{t.label}</option>)}
            </select>
          </Field>
          <Field label="Quartier" id="quartier">
            <input id="quartier" className={inputClass} {...register('quartier')} />
          </Field>
        </div>
        <Field label="Adresse" id="adresse" required error={errors.adresse && 'Requis'}>
          <input id="adresse" className={inputClass} {...register('adresse', { required: true })} />
        </Field>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Latitude" id="latitude" required hint="ex. 3.8667" error={errors.latitude && 'Requis'}>
            <input id="latitude" type="number" step="any" className={inputClass} {...register('latitude', { required: true })} />
          </Field>
          <Field label="Longitude" id="longitude" required hint="ex. 11.5167" error={errors.longitude && 'Requis'}>
            <input id="longitude" type="number" step="any" className={inputClass} {...register('longitude', { required: true })} />
          </Field>
        </div>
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
          disabled={mutation.isPending}
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-accent px-4 py-2.5 font-semibold text-white shadow-soft transition-all hover:shadow-glow disabled:opacity-50"
        >
          {mutation.isPending && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
          {editing ? 'Enregistrer' : 'Créer'}
        </button>
      </form>
    </Modal>
  );
}

export default function AdminEtablissements() {
  const qc = useQueryClient();
  const [modal, setModal] = useState({ open: false, initial: null });

  const { data: etabs = [], isLoading } = useQuery({
    queryKey: ['admin', 'etablissements'],
    queryFn: etablissementsApi.adminList,
  });

  const suspend = useMutation({
    mutationFn: (id) => etablissementsApi.remove(id),
    onSuccess: () => { toast.success('Établissement suspendu'); qc.invalidateQueries({ queryKey: ['admin', 'etablissements'] }); },
    onError: (e) => toast.error(e.response?.data?.error || 'Erreur'),
  });

  return (
    <DashboardLayout title="Établissements" subtitle="Gérez le réseau hospitalier de la plateforme.">
      <div className="mb-6 flex justify-end">
        <button
          type="button"
          onClick={() => setModal({ open: true, initial: null })}
          className="inline-flex items-center gap-2 rounded-xl bg-accent px-4 py-2.5 text-sm font-semibold text-white shadow-soft transition-all hover:shadow-glow"
        >
          <Plus className="h-4 w-4" aria-hidden="true" /> Nouvel établissement
        </button>
      </div>

      {isLoading ? (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 4 }).map((_, i) => <div key={i} className="h-44 shimmer rounded-2xl" />)}
        </div>
      ) : (
        <Stagger className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {etabs.map((e) => (
            <motion.div key={e.id} variants={itemVariants} className="card p-5">
              <div className="mb-3 flex items-start justify-between">
                <span className="grid h-11 w-11 place-items-center rounded-2xl bg-primary-50 text-primary-600">
                  <Building2 className="h-5 w-5" aria-hidden="true" />
                </span>
                <span className={`rounded-full px-2 py-0.5 text-xs font-semibold ${ETAT_BADGE[e.etat]}`}>{e.etat}</span>
              </div>
              <h3 className="font-semibold text-primary-800">{e.nom}</h3>
              <p className="flex items-center gap-1 text-sm text-primary-600">
                <MapPin className="h-3.5 w-3.5" aria-hidden="true" /> {e.quartier || e.adresse}
              </p>
              <p className="mt-2 text-xs text-primary-500">
                {e._count?.services ?? 0} services · {e._count?.specialistes ?? 0} spécialistes
              </p>
              <div className="mt-4 flex gap-2">
                <button
                  type="button"
                  onClick={() => setModal({ open: true, initial: { ...e, latitude: Number(e.latitude), longitude: Number(e.longitude) } })}
                  className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-primary-50 px-3 py-1.5 text-sm font-semibold text-primary-700 transition-colors hover:bg-primary-100"
                >
                  <Pencil className="h-3.5 w-3.5" aria-hidden="true" /> Modifier
                </button>
                {e.etat === 'actif' && (
                  <button
                    type="button"
                    onClick={() => suspend.mutate(e.id)}
                    className="inline-flex items-center justify-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-semibold text-status-plein transition-colors hover:bg-status-plein/10"
                  >
                    <Ban className="h-3.5 w-3.5" aria-hidden="true" /> Suspendre
                  </button>
                )}
              </div>
            </motion.div>
          ))}
        </Stagger>
      )}

      <EtabModal
        open={modal.open}
        initial={modal.initial}
        onClose={() => setModal({ open: false, initial: null })}
        key={modal.initial?.id || 'new'}
      />
    </DashboardLayout>
  );
}
