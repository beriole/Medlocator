import { z } from 'zod';

// Inscription : un visiteur choisit le rôle patient OU opérateur.
// (Le rôle admin n'est jamais créé via l'inscription publique.)
export const registerSchema = z.object({
  body: z
    .object({
      nom: z.string().min(2, 'Le nom est requis').max(100),
      prenom: z.string().max(100).optional(),
      email: z.string().email('Email invalide').max(150),
      password: z.string().min(8, 'Le mot de passe doit faire au moins 8 caractères').max(72),
      telephone: z.string().max(20).optional(),
      role: z.enum(['patient', 'operateur'], {
        errorMap: () => ({ message: 'Rôle invalide (patient ou operateur)' }),
      }),
      // Requis uniquement pour un opérateur : l'établissement représenté.
      etablissementId: z.coerce.number().int().positive().optional(),
      poste: z.string().max(100).optional(),
    })
    .refine((d) => d.role !== 'operateur' || d.etablissementId != null, {
      message: 'Un opérateur doit indiquer son établissement (etablissementId)',
      path: ['etablissementId'],
    }),
});

export const loginSchema = z.object({
  body: z.object({
    email: z.string().email('Email invalide'),
    password: z.string().min(1, 'Mot de passe requis'),
  }),
});

export const refreshSchema = z.object({
  body: z.object({
    refreshToken: z.string().min(10, 'Refresh token requis'),
  }),
});
