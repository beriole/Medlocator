import { z } from 'zod';

export const createAnnonceSchema = z.object({
  body: z.object({
    titre: z.string().min(2).max(200),
    description: z.string().min(2),
    fichier: z.string().max(255).optional(),
    typeAnnonce: z.enum(['recrutement', 'information', 'evenement', 'urgence']),
  }),
});

export const updateAnnonceSchema = z.object({
  body: z.object({
    titre: z.string().min(2).max(200).optional(),
    description: z.string().min(2).optional(),
    fichier: z.string().max(255).optional(),
    typeAnnonce: z.enum(['recrutement', 'information', 'evenement', 'urgence']).optional(),
    visible: z.boolean().optional(),
  }),
});

export const initierPaiementSchema = z.object({
  body: z.object({
    objetType: z.enum(['rendezvous', 'boost_annonce', 'boost_compte']),
    objetId: z.coerce.number().int().positive().optional(),
    montant: z.coerce.number().positive().max(10000000),
  }),
});
