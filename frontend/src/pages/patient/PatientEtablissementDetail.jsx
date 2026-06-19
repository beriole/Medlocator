import { useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';
import { ArrowLeft, MapPin, BedDouble, Stethoscope, Star, CalendarPlus, Wifi, Loader2, MessageSquarePlus } from 'lucide-react';
import DashboardLayout from '../../components/layout/DashboardLayout';
import Modal from '../../components/ui/Modal';
import Field, { inputClass } from '../../components/ui/Field';
import LitsBadge from '../../components/shared/LitsBadge';
import { Stagger, itemVariants } from '../../components/motion/Motion';
import { etablissementsApi, specialistesApi } from '../../api/hopital.api';
import { rendezvousApi, commentairesApi } from '../../api/interactions.api';
import { useDisponibilite } from '../../hooks/useDisponibilite';

function BookRdvModal({ open, onClose, specialiste }) {
  const qc = useQueryClient();
  const { register, handleSubmit, reset, formState: { errors } } = useForm();
  const create = useMutation({
    mutationFn: (body) => rendezvousApi.create({ ...body, specialisteId: specialiste.id }),
    onSuccess: () => {
      toast.success('Rendez-vous demandé — en attente de confirmation');
      qc.invalidateQueries({ queryKey: ['rendezvous'] });
      reset();
      onClose();
    },
    onError: (e) => toast.error(e.response?.data?.error || 'Échec de la demande'),
  });

  return (
    <Modal open={open} onClose={onClose} title={specialiste ? `RDV avec Dr ${specialiste.nom}` : 'Prendre rendez-vous'}>
      <form onSubmit={handleSubmit((d) => create.mutate(d))} className="space-y-4">
        <Field label="Motif" id="objet" required error={errors.objet && 'Requis'}>
          <input id="objet" placeholder="Consultation, suivi…" className={inputClass} {...register('objet', { required: true })} />
        </Field>
        <Field label="Date et heure" id="dateRdv" required error={errors.dateRdv && 'Requis'}>
          <input id="dateRdv" type="datetime-local" className={inputClass} {...register('dateRdv', { required: true })} />
        </Field>
        <Field label="Notes (optionnel)" id="notes">
          <textarea id="notes" rows={3} className={inputClass} {...register('notes')} />
        </Field>
        <button
          type="submit"
          disabled={create.isPending}
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-accent px-4 py-2.5 font-semibold text-white shadow-soft transition-all hover:shadow-glow disabled:opacity-50"
        >
          {create.isPending && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
          Confirmer la demande
        </button>
      </form>
    </Modal>
  );
}

function AvisModal({ open, onClose, etablissementId }) {
  const qc = useQueryClient();
  const [note, setNote] = useState(5);
  const { register, handleSubmit, reset, formState: { errors } } = useForm();
  const create = useMutation({
    mutationFn: (body) => commentairesApi.create({ ...body, etablissementId, note }),
    onSuccess: (res) => {
      toast.success(res.message || 'Avis enregistré');
      qc.invalidateQueries({ queryKey: ['avis', etablissementId] });
      reset();
      onClose();
    },
    onError: (e) => toast.error(e.response?.data?.error || 'Échec'),
  });

  return (
    <Modal open={open} onClose={onClose} title="Laisser un avis">
      <form onSubmit={handleSubmit((d) => create.mutate(d))} className="space-y-4">
        <div>
          <span className="mb-1 block text-sm font-medium text-primary-900">Note</span>
          <div className="flex gap-1">
            {[1, 2, 3, 4, 5].map((n) => (
              <button key={n} type="button" onClick={() => setNote(n)} aria-label={`${n} étoiles`}>
                <Star className={`h-7 w-7 ${n <= note ? 'fill-status-tendu text-status-tendu' : 'text-primary-200'}`} aria-hidden="true" />
              </button>
            ))}
          </div>
        </div>
        <Field label="Votre avis" id="message" required error={errors.message && 'Requis'}>
          <textarea id="message" rows={3} className={inputClass} {...register('message', { required: true })} />
        </Field>
        <button
          type="submit"
          disabled={create.isPending}
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-accent px-4 py-2.5 font-semibold text-white shadow-soft transition-all hover:shadow-glow disabled:opacity-50"
        >
          {create.isPending && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
          Publier l’avis
        </button>
      </form>
    </Modal>
  );
}

export default function PatientEtablissementDetail() {
  const { id } = useParams();
  const etablissementId = Number(id);
  const [rdvSpecialiste, setRdvSpecialiste] = useState(null);
  const [avisOpen, setAvisOpen] = useState(false);

  const { connected } = useDisponibilite(etablissementId);

  const { data: etab } = useQuery({ queryKey: ['etablissement', etablissementId], queryFn: () => etablissementsApi.detail(etablissementId) });
  const { data: services = [] } = useQuery({ queryKey: ['services', etablissementId], queryFn: () => etablissementsApi.services(etablissementId) });
  const { data: specialistes = [] } = useQuery({ queryKey: ['specialistes', etablissementId], queryFn: () => specialistesApi.list({ etablissementId }) });
  const { data: avis = [] } = useQuery({ queryKey: ['avis', etablissementId], queryFn: () => commentairesApi.listPublic({ etablissementId }) });

  return (
    <DashboardLayout title={etab?.nom || 'Établissement'}>
      <Link to="/patient/etablissements" className="mb-4 inline-flex items-center gap-1.5 text-sm font-medium text-primary-600 hover:text-primary-700">
        <ArrowLeft className="h-4 w-4" aria-hidden="true" /> Retour
      </Link>

      {etab && (
        <p className="mb-2 flex items-center gap-1 text-primary-600">
          <MapPin className="h-4 w-4" aria-hidden="true" /> {etab.adresse}
          {etab.quartier ? ` · ${etab.quartier}` : ''}
        </p>
      )}
      <div className={`mb-8 inline-flex items-center gap-2 rounded-full px-3 py-1 text-xs font-semibold ${connected ? 'bg-status-dispo/10 text-status-dispo' : 'bg-status-tendu/10 text-status-tendu'}`}>
        <Wifi className="h-3.5 w-3.5" aria-hidden="true" /> {connected ? 'Disponibilités en direct' : 'Connexion…'}
      </div>

      {/* Services — disponibilité live */}
      <h2 className="mb-4 flex items-center gap-2 text-lg font-semibold text-primary-800">
        <BedDouble className="h-5 w-5 text-primary-600" aria-hidden="true" /> Disponibilité des lits
      </h2>
      <Stagger className="mb-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {services.map((s) => (
          <motion.div key={s.id} variants={itemVariants} className="card p-5">
            <div className="flex items-start justify-between">
              <div>
                <h3 className="font-semibold text-primary-800">{s.nom}</h3>
                <p className="text-xs uppercase tracking-wide text-primary-500">{s.typeService.replace('_', ' ')}</p>
              </div>
              <LitsBadge disponibles={s.litsDisponibles} total={s.litsTotal} />
            </div>
            <p className="mt-3 text-3xl font-bold text-primary-800">
              {s.litsDisponibles}
              <span className="text-base font-normal text-primary-500"> / {s.litsTotal} lits</span>
            </p>
          </motion.div>
        ))}
      </Stagger>

      {/* Spécialistes — prise de RDV */}
      <h2 className="mb-4 flex items-center gap-2 text-lg font-semibold text-primary-800">
        <Stethoscope className="h-5 w-5 text-primary-600" aria-hidden="true" /> Spécialistes
      </h2>
      <Stagger className="mb-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {specialistes.map((sp) => (
          <motion.div key={sp.id} variants={itemVariants} className="card flex flex-col p-5">
            <h3 className="font-semibold text-primary-800">Dr {sp.nom} {sp.prenom || ''}</h3>
            <p className="text-sm text-primary-600">{sp.specialite}</p>
            <button
              type="button"
              onClick={() => setRdvSpecialiste(sp)}
              disabled={sp.statut === 'indisponible' || sp.statut === 'conge'}
              className="mt-4 inline-flex items-center justify-center gap-2 rounded-xl bg-accent px-3 py-2 text-sm font-semibold text-white shadow-soft transition-all hover:shadow-glow disabled:cursor-not-allowed disabled:opacity-40"
            >
              <CalendarPlus className="h-4 w-4" aria-hidden="true" /> Prendre RDV
            </button>
          </motion.div>
        ))}
      </Stagger>

      {/* Avis */}
      <div className="mb-4 flex items-center justify-between">
        <h2 className="flex items-center gap-2 text-lg font-semibold text-primary-800">
          <Star className="h-5 w-5 text-primary-600" aria-hidden="true" /> Avis
        </h2>
        <button
          type="button"
          onClick={() => setAvisOpen(true)}
          className="inline-flex items-center gap-1.5 rounded-xl bg-primary-50 px-3 py-1.5 text-sm font-semibold text-primary-700 transition-colors hover:bg-primary-100"
        >
          <MessageSquarePlus className="h-4 w-4" aria-hidden="true" /> Laisser un avis
        </button>
      </div>
      {avis.length === 0 ? (
        <p className="card p-6 text-center text-sm text-primary-500">Aucun avis publié pour le moment.</p>
      ) : (
        <div className="space-y-3">
          {avis.map((a) => (
            <div key={a.id} className="card p-4">
              <div className="flex items-center gap-1">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star key={i} className={`h-4 w-4 ${i < (a.note || 0) ? 'fill-status-tendu text-status-tendu' : 'text-primary-200'}`} aria-hidden="true" />
                ))}
              </div>
              <p className="mt-1 text-sm text-primary-700">{a.message}</p>
              <p className="mt-1 text-xs text-primary-400">
                {a.patient?.utilisateur?.nom || 'Patient'}
              </p>
            </div>
          ))}
        </div>
      )}

      <BookRdvModal open={!!rdvSpecialiste} specialiste={rdvSpecialiste} onClose={() => setRdvSpecialiste(null)} />
      <AvisModal open={avisOpen} etablissementId={etablissementId} onClose={() => setAvisOpen(false)} />
    </DashboardLayout>
  );
}
