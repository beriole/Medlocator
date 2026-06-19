import { z } from 'zod';

// ── Rendez-vous (patient) ────────────────────────────────────
export const createRendezvousSchema = z.object({
  body: z.object({
    specialisteId: z.coerce.number().int().positive(),
    objet: z.string().min(2).max(255),
    dateRdv: z.coerce.date(),
    notes: z.string().max(2000).optional(),
  }),
});

export const statutRendezvousSchema = z.object({
  body: z.object({ statut: z.enum(['confirme', 'annule', 'effectue']) }),
});

// ── Demande (patient) ────────────────────────────────────────
export const createDemandeSchema = z.object({
  body: z.object({
    objet: z.string().min(2).max(255),
    description: z.string().max(2000).optional(),
    typeDemande: z.enum(['lit', 'rendezvous', 'information', 'urgence']),
    operateurId: z.coerce.number().int().positive().optional(),
    serviceId: z.coerce.number().int().positive().optional(),
  }),
});

export const updateDemandeSchema = z.object({
  body: z.object({ statut: z.enum(['en_cours', 'validee', 'rejetee']) }),
});

// ── Commentaire / avis (patient) ─────────────────────────────
export const createCommentaireSchema = z.object({
  body: z
    .object({
      etablissementId: z.coerce.number().int().positive().optional(),
      serviceId: z.coerce.number().int().positive().optional(),
      specialisteId: z.coerce.number().int().positive().optional(),
      note: z.coerce.number().int().min(1).max(5).optional(),
      objet: z.string().max(200).optional(),
      message: z.string().min(2).max(2000),
    })
    .refine((d) => d.etablissementId || d.serviceId || d.specialisteId, {
      message: 'Indiquez la cible de l’avis (établissement, service ou spécialiste)',
      path: ['etablissementId'],
    }),
});
