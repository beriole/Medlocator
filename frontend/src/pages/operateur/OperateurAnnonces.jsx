import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';
import { Plus, Megaphone, Pencil, Trash2, Rocket, Sparkles, Loader2 } from 'lucide-react';
import DashboardLayout from '../../components/layout/DashboardLayout';
import Modal from '../../components/ui/Modal';
import Field, { inputClass } from '../../components/ui/Field';
import { Stagger, itemVariants } from '../../components/motion/Motion';
import { annoncesApi, paiementsApi } from '../../api/business.api';

const TYPES = [
  { v: 'information', label: 'Information' },
  { v: 'recrutement', label: 'Recrutement' },
  { v: 'evenement', label: 'Événement' },
  { v: 'urgence', label: 'Urgence' },
];

function AnnonceModal({ open, onClose, initial }) {
  const qc = useQueryClient();
  const editing = !!initial?.id;
  const { register, handleSubmit, formState: { errors } } = useForm({ defaultValues: initial || { typeAnnonce: 'information' } });
  const mutation = useMutation({
    mutationFn: (body) => (editing ? annoncesApi.update(initial.id, body) : annoncesApi.create(body)),
    onSuccess: () => {
      toast.success(editing ? 'Annonce mise à jour' : 'Annonce publiée');
      qc.invalidateQueries({ queryKey: ['annonces', 'mine'] });
      onClose();
    },
    onError: (e) => toast.error(e.response?.data?.error || 'Erreur'),
  });

  return (
    <Modal open={open} onClose={onClose} title={editing ? 'Modifier l’annonce' : 'Nouvelle annonce'}>
      <form onSubmit={handleSubmit((d) => mutation.mutate(d))} className="space-y-4">
        <Field label="Titre" id="titre" required error={errors.titre && 'Requis'}>
          <input id="titre" className={inputClass} {...register('titre', { required: true })} />
        </Field>
        <Field label="Type" id="typeAnnonce">
          <select id="typeAnnonce" className={inputClass} {...register('typeAnnonce')}>
            {TYPES.map((t) => <option key={t.v} value={t.v}>{t.label}</option>)}
          </select>
        </Field>
        <Field label="Description" id="description" required error={errors.description && 'Requis'}>
          <textarea id="description" rows={4} className={inputClass} {...register('description', { required: true })} />
        </Field>
        <button
          type="submit"
          disabled={mutation.isPending}
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-accent px-4 py-2.5 font-semibold text-white shadow-soft transition-all hover:shadow-glow disabled:opacity-50"
        >
          {mutation.isPending && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
          {editing ? 'Enregistrer' : 'Publier'}
        </button>
      </form>
    </Modal>
  );
}

function BoostModal({ open, onClose, onConfirm, pending }) {
  const { register, handleSubmit, formState: { errors } } = useForm();
  return (
    <Modal open={open} onClose={onClose} title="Booster l’annonce · 1000 FCFA">
      <form onSubmit={handleSubmit((d) => onConfirm(d.phone))} className="space-y-4">
        <p className="rounded-xl bg-accent/10 p-3 text-sm text-accent">
          Une demande de paiement Mobile Money (Orange Money / MTN MoMo) sera envoyée
          sur ce numéro. Confirmez-la sur votre téléphone.
        </p>
        <Field label="Numéro Mobile Money" id="phone" required error={errors.phone && (errors.phone.message || 'Requis')}>
          <input
            id="phone"
            type="tel"
            placeholder="6XXXXXXXX"
            className={inputClass}
            {...register('phone', { required: true, pattern: { value: /^(237)?6\d{8}$/, message: 'Numéro invalide (ex. 6XXXXXXXX)' } })}
          />
        </Field>
        <button
          type="submit"
          disabled={pending}
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-status-tendu px-4 py-2.5 font-semibold text-white shadow-soft transition-all hover:opacity-90 disabled:opacity-50"
        >
          {pending ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : <Rocket className="h-4 w-4" aria-hidden="true" />}
          Envoyer la demande de paiement
        </button>
      </form>
    </Modal>
  );
}

export default function OperateurAnnonces() {
  const qc = useQueryClient();
  const [modal, setModal] = useState({ open: false, initial: null });
  const [boostTarget, setBoostTarget] = useState(null);
  const [boostingId, setBoostingId] = useState(null);
  const { data: annonces = [], isLoading } = useQuery({ queryKey: ['annonces', 'mine'], queryFn: annoncesApi.listMine });

  const rafraichir = () => {
    qc.invalidateQueries({ queryKey: ['annonces', 'mine'] });
    qc.invalidateQueries({ queryKey: ['paiements'] });
  };

  // Mode Fapshi réel : ouvre la page de paiement et vérifie le statut
  // par polling (le webhook ne joint pas localhost en développement).
  const suivrePaiement = (paiementId, annonceId) => {
    setBoostingId(annonceId);
    const debut = Date.now();
    const tick = async () => {
      try {
        const { paiement } = await paiementsApi.verifier(paiementId);
        if (paiement?.statut === 'valide') {
          toast.success('Paiement confirmé — annonce boostée');
          setBoostingId(null);
          rafraichir();
          return;
        }
        if (paiement?.statut === 'echoue') {
          toast.error('Paiement échoué');
          setBoostingId(null);
          return;
        }
      } catch {
        /* on réessaie */
      }
      if (Date.now() - debut < 3 * 60 * 1000) setTimeout(tick, 4000);
      else {
        setBoostingId(null);
        toast('Paiement non confirmé. Réessayez après l’avoir finalisé.', { icon: '⏳' });
      }
    };
    setTimeout(tick, 5000);
  };

  const boost = useMutation({
    mutationFn: ({ id, phone }) => annoncesApi.boost(id, phone),
    onSuccess: (res, { id }) => {
      if (res.simulated) {
        toast.success(res.message || 'Annonce boostée');
        rafraichir();
      } else if (res.direct) {
        // Push USSD : confirmation sur le téléphone, puis polling.
        toast('Demande envoyée — confirmez le paiement sur votre téléphone', { icon: '📲', duration: 6000 });
        setBoostTarget(null);
        suivrePaiement(res.paiementId, id);
      } else if (res.link) {
        window.open(res.link, '_blank', 'noopener');
        setBoostTarget(null);
        suivrePaiement(res.paiementId, id);
      }
    },
    onError: (e) => toast.error(e.response?.data?.details?.[0]?.message || e.response?.data?.error || 'Échec du boost'),
  });

  const remove = useMutation({
    mutationFn: (id) => annoncesApi.remove(id),
    onSuccess: () => { toast.success('Annonce supprimée'); qc.invalidateQueries({ queryKey: ['annonces', 'mine'] }); },
    onError: (e) => toast.error(e.response?.data?.error || 'Erreur'),
  });

  return (
    <DashboardLayout title="Annonces" subtitle="Publiez des annonces et boostez leur visibilité.">
      <div className="mb-6 flex justify-end">
        <button
          type="button"
          onClick={() => setModal({ open: true, initial: null })}
          className="inline-flex items-center gap-2 rounded-xl bg-accent px-4 py-2.5 text-sm font-semibold text-white shadow-soft transition-all hover:shadow-glow"
        >
          <Plus className="h-4 w-4" aria-hidden="true" /> Nouvelle annonce
        </button>
      </div>

      {isLoading ? (
        <div className="grid gap-5 sm:grid-cols-2">
          {Array.from({ length: 2 }).map((_, i) => <div key={i} className="h-40 shimmer rounded-2xl" />)}
        </div>
      ) : annonces.length === 0 ? (
        <div className="card flex flex-col items-center gap-2 p-12 text-center">
          <Megaphone className="h-8 w-8 text-primary-400" aria-hidden="true" />
          <p className="text-primary-600">Aucune annonce. Publiez-en une pour commencer.</p>
        </div>
      ) : (
        <Stagger className="grid gap-5 sm:grid-cols-2">
          {annonces.map((a) => (
            <motion.div key={a.id} variants={itemVariants} className={`card p-5 ${a.isBoostee ? 'ring-2 ring-status-tendu/40' : ''}`}>
              <div className="mb-2 flex items-start justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="grid h-10 w-10 place-items-center rounded-2xl bg-primary-50 text-primary-600">
                    <Megaphone className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <span className="rounded-full bg-muted px-2 py-0.5 text-[10px] font-semibold uppercase text-primary-500">{a.typeAnnonce}</span>
                </div>
                {a.isBoostee && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-status-tendu/10 px-2 py-0.5 text-xs font-semibold text-status-tendu">
                    <Sparkles className="h-3 w-3" aria-hidden="true" /> Boostée
                  </span>
                )}
              </div>
              <h3 className="font-semibold text-primary-800">{a.titre}</h3>
              <p className="mt-1 line-clamp-3 text-sm text-primary-600">{a.description}</p>
              <div className="mt-4 flex flex-wrap gap-2">
                {!a.isBoostee && (
                  <button
                    type="button"
                    onClick={() => setBoostTarget(a)}
                    disabled={boost.isPending || boostingId === a.id}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-status-tendu px-3 py-1.5 text-sm font-semibold text-white transition-all hover:opacity-90 disabled:opacity-50"
                  >
                    {boostingId === a.id ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> En attente de paiement…
                      </>
                    ) : (
                      <>
                        <Rocket className="h-4 w-4" aria-hidden="true" /> Booster · 1000 FCFA
                      </>
                    )}
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setModal({ open: true, initial: a })}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-primary-50 px-3 py-1.5 text-sm font-semibold text-primary-700 transition-colors hover:bg-primary-100"
                >
                  <Pencil className="h-3.5 w-3.5" aria-hidden="true" /> Modifier
                </button>
                <button
                  type="button"
                  onClick={() => remove.mutate(a.id)}
                  aria-label="Supprimer"
                  className="inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-semibold text-status-plein transition-colors hover:bg-status-plein/10"
                >
                  <Trash2 className="h-3.5 w-3.5" aria-hidden="true" /> Supprimer
                </button>
              </div>
            </motion.div>
          ))}
        </Stagger>
      )}

      <AnnonceModal open={modal.open} initial={modal.initial} onClose={() => setModal({ open: false, initial: null })} key={modal.initial?.id || 'new'} />
      <BoostModal
        open={!!boostTarget}
        pending={boost.isPending}
        onClose={() => setBoostTarget(null)}
        onConfirm={(phone) => boost.mutate({ id: boostTarget.id, phone })}
      />
    </DashboardLayout>
  );
}
