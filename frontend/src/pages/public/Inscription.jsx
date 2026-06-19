import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Link, useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { Loader2, User, Building2 } from 'lucide-react';
import AuthLayout from '../../components/layout/AuthLayout';
import Field, { inputClass } from '../../components/ui/Field';
import { useAuthStore, dashboardPath } from '../../stores/authStore';
import { api } from '../../api/client';

const schema = z
  .object({
    nom: z.string().min(2, 'Le nom est requis'),
    prenom: z.string().optional(),
    email: z.string().email('Email invalide'),
    telephone: z.string().optional(),
    password: z.string().min(8, 'Au moins 8 caractères'),
    role: z.enum(['patient', 'operateur']),
    etablissementId: z.string().optional(),
    poste: z.string().optional(),
  })
  .refine((d) => d.role !== 'operateur' || !!d.etablissementId, {
    message: 'Sélectionnez votre établissement',
    path: ['etablissementId'],
  });

export default function Inscription() {
  const navigate = useNavigate();
  const registerUser = useAuthStore((s) => s.register);
  const {
    register,
    handleSubmit,
    watch,
    formState: { errors, isSubmitting },
  } = useForm({ resolver: zodResolver(schema), defaultValues: { role: 'patient' } });

  const role = watch('role');

  const { data } = useQuery({
    queryKey: ['etablissements-list'],
    queryFn: async () => (await api.get('/etablissements')).data.etablissements,
    enabled: role === 'operateur',
  });

  const onSubmit = async (values) => {
    try {
      const payload = {
        ...values,
        etablissementId: values.role === 'operateur' ? Number(values.etablissementId) : undefined,
      };
      const res = await registerUser(payload);
      if (res.accessToken) {
        toast.success('Compte créé avec succès');
        navigate(dashboardPath(res.user.role), { replace: true });
      } else {
        toast.success(res.message || 'Inscription enregistrée');
        navigate('/connexion', { replace: true });
      }
    } catch (err) {
      const apiErr = err.response?.data;
      toast.error(apiErr?.details?.[0]?.message || apiErr?.error || 'Inscription impossible');
    }
  };

  return (
    <AuthLayout title="Créer un compte" subtitle="Rejoignez MedLocator">
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
        {/* Choix du rôle */}
        <fieldset>
          <legend className="mb-1 block text-sm font-medium text-primary-900">Je suis…</legend>
          <div className="grid grid-cols-2 gap-3">
            {[
              { v: 'patient', label: 'Patient', Icon: User },
              { v: 'operateur', label: 'Opérateur de santé', Icon: Building2 },
            ].map(({ v, label, Icon }) => (
              <label
                key={v}
                className={`flex cursor-pointer items-center gap-2 rounded-lg border p-3 text-sm font-medium transition-colors duration-200 ${
                  role === v ? 'border-accent bg-primary-50 text-accent' : 'border-line text-primary-700'
                }`}
              >
                <input type="radio" value={v} className="sr-only" {...register('role')} />
                <Icon className="h-4 w-4" aria-hidden="true" />
                {label}
              </label>
            ))}
          </div>
        </fieldset>

        <div className="grid grid-cols-2 gap-3">
          <Field label="Nom" id="nom" required error={errors.nom?.message}>
            <input id="nom" className={inputClass} aria-invalid={!!errors.nom} {...register('nom')} />
          </Field>
          <Field label="Prénom" id="prenom">
            <input id="prenom" className={inputClass} {...register('prenom')} />
          </Field>
        </div>

        <Field label="Email" id="email" required error={errors.email?.message}>
          <input id="email" type="email" autoComplete="email" className={inputClass} aria-invalid={!!errors.email} {...register('email')} />
        </Field>

        <Field label="Téléphone" id="telephone" hint="Format Cameroun, ex. +237 6XX XXX XXX">
          <input id="telephone" type="tel" autoComplete="tel" className={inputClass} {...register('telephone')} />
        </Field>

        <Field label="Mot de passe" id="password" required error={errors.password?.message} hint="Au moins 8 caractères">
          <input id="password" type="password" autoComplete="new-password" className={inputClass} aria-invalid={!!errors.password} {...register('password')} />
        </Field>

        {role === 'operateur' && (
          <>
            <Field label="Établissement" id="etablissementId" required error={errors.etablissementId?.message}>
              <select id="etablissementId" className={inputClass} aria-invalid={!!errors.etablissementId} {...register('etablissementId')}>
                <option value="">— Sélectionner —</option>
                {(data || []).map((e) => (
                  <option key={e.id} value={e.id}>
                    {e.nom} {e.quartier ? `(${e.quartier})` : ''}
                  </option>
                ))}
              </select>
            </Field>
            <Field label="Poste" id="poste" hint="Ex. directeur, infirmier chef">
              <input id="poste" className={inputClass} {...register('poste')} />
            </Field>
            <p className="rounded-lg bg-primary-50 p-3 text-xs text-primary-700">
              Les comptes opérateurs sont activés après validation par un administrateur.
            </p>
          </>
        )}

        <button
          type="submit"
          disabled={isSubmitting}
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-accent px-4 py-2.5 font-semibold text-white shadow-soft transition-all duration-200 hover:shadow-glow active:scale-[0.99] disabled:opacity-50"
        >
          {isSubmitting && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
          Créer mon compte
        </button>
      </form>
      <p className="mt-5 text-center text-sm text-primary-700">
        Déjà inscrit ?{' '}
        <Link to="/connexion" className="font-semibold text-accent hover:underline">
          Se connecter
        </Link>
      </p>
    </AuthLayout>
  );
}
