import { z } from 'zod';

const TYPE_ETAB = ['hopital', 'clinique', 'centre_sante', 'urgences'];
const TYPE_SERVICE = ['urgences', 'reanimation', 'chirurgie', 'pediatrie', 'maternite', 'medecine_generale', 'autre'];
const STATUT_SERVICE = ['ouvert', 'ferme', 'surcharge'];
const STATUT_SPECIALISTE = ['disponible', 'indisponible', 'en_consultation', 'conge'];
const ETAT_INFRA = ['disponible', 'en_usage', 'maintenance'];

// ── Établissement (admin) ────────────────────────────────────
export const createEtablissementSchema = z.object({
  body: z.object({
    nom: z.string().min(2).max(150),
    type: z.enum(TYPE_ETAB),
    adresse: z.string().min(2).max(255),
    quartier: z.string().max(100).optional(),
    email: z.string().email().max(150).optional().or(z.literal('')),
    telephone: z.string().max(20).optional(),
    latitude: z.coerce.number().min(-90).max(90),
    longitude: z.coerce.number().min(-180).max(180),
    description: z.string().optional(),
  }),
});

export const updateEtablissementSchema = z.object({
  body: createEtablissementSchema.shape.body.partial().extend({
    etat: z.enum(['actif', 'suspendu', 'ferme']).optional(),
  }),
});

// ── Service ──────────────────────────────────────────────────
export const createServiceSchema = z.object({
  body: z.object({
    etablissementId: z.coerce.number().int().positive(),
    nom: z.string().min(2).max(120),
    typeService: z.enum(TYPE_SERVICE),
    litsTotal: z.coerce.number().int().min(0).max(10000).default(0),
    litsDisponibles: z.coerce.number().int().min(0).default(0),
    litsOccupes: z.coerce.number().int().min(0).default(0),
    litsMaintenance: z.coerce.number().int().min(0).default(0),
  }),
});

export const updateServiceSchema = z.object({
  body: z.object({
    nom: z.string().min(2).max(120).optional(),
    typeService: z.enum(TYPE_SERVICE).optional(),
    litsTotal: z.coerce.number().int().min(0).optional(),
    statutService: z.enum(STATUT_SERVICE).optional(),
  }),
});

// Mise à jour de disponibilité (le geste métier central de l'opérateur).
export const disponibiliteSchema = z.object({
  body: z
    .object({
      litsDisponibles: z.coerce.number().int().min(0),
      litsOccupes: z.coerce.number().int().min(0),
      litsMaintenance: z.coerce.number().int().min(0),
    })
    .refine((d) => d.litsDisponibles + d.litsOccupes + d.litsMaintenance >= 0, { message: 'Valeurs invalides' }),
});

// ── Spécialiste ──────────────────────────────────────────────
export const createSpecialisteSchema = z.object({
  body: z.object({
    etablissementId: z.coerce.number().int().positive(),
    nom: z.string().min(2).max(100),
    prenom: z.string().max(100).optional(),
    specialite: z.string().min(2).max(120),
    email: z.string().email().max(150).optional().or(z.literal('')),
    telephone: z.string().max(20).optional(),
    statut: z.enum(STATUT_SPECIALISTE).optional(),
  }),
});

export const updateSpecialisteSchema = z.object({
  body: createSpecialisteSchema.shape.body.partial().omit({ etablissementId: true }),
});

export const statutSpecialisteSchema = z.object({
  body: z.object({ statut: z.enum(STATUT_SPECIALISTE) }),
});

// ── Infrastructure / équipement ──────────────────────────────
export const createInfrastructureSchema = z.object({
  body: z.object({
    serviceId: z.coerce.number().int().positive(),
    nom: z.string().min(2).max(150),
    description: z.string().optional(),
    quantite: z.coerce.number().int().min(0).default(1),
    etat: z.enum(ETAT_INFRA).optional(),
  }),
});

export const updateInfrastructureSchema = z.object({
  body: createInfrastructureSchema.shape.body.partial().omit({ serviceId: true }),
});
