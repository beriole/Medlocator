import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Link, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { Loader2 } from 'lucide-react';
import AuthLayout from '../../components/layout/AuthLayout';
import Field, { inputClass } from '../../components/ui/Field';
import { useAuthStore, dashboardPath } from '../../stores/authStore';

const schema = z.object({
  email: z.string().email('Email invalide'),
  password: z.string().min(1, 'Mot de passe requis'),
});

export default function Connexion() {
  const navigate = useNavigate();
  const login = useAuthStore((s) => s.login);
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({ resolver: zodResolver(schema) });

  const onSubmit = async (values) => {
    try {
      const user = await login(values);
      toast.success(`Bienvenue, ${user.nom}`);
      navigate(dashboardPath(user.role), { replace: true });
    } catch (err) {
      toast.error(err.response?.data?.error || 'Connexion impossible');
    }
  };

  return (
    <AuthLayout title="Connexion" subtitle="Accédez à votre espace MedLocator">
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
        <Field label="Email" id="email" required error={errors.email?.message}>
          <input
            id="email"
            type="email"
            autoComplete="email"
            className={inputClass}
            aria-invalid={!!errors.email}
            {...register('email')}
          />
        </Field>
        <Field label="Mot de passe" id="password" required error={errors.password?.message}>
          <input
            id="password"
            type="password"
            autoComplete="current-password"
            className={inputClass}
            aria-invalid={!!errors.password}
            {...register('password')}
          />
        </Field>
        <button
          type="submit"
          disabled={isSubmitting}
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-accent px-4 py-2.5 font-semibold text-white shadow-soft transition-all duration-200 hover:shadow-glow active:scale-[0.99] disabled:opacity-50"
        >
          {isSubmitting && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
          Se connecter
        </button>
      </form>
      <p className="mt-5 text-center text-sm text-primary-700">
        Pas encore de compte ?{' '}
        <Link to="/inscription" className="font-semibold text-accent hover:underline">
          Créer un compte
        </Link>
      </p>
    </AuthLayout>
  );
}
