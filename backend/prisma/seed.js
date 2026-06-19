import 'dotenv/config';
import bcrypt from 'bcryptjs';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Seed MedLocator…');

  // ── Administrateur par défaut ──────────────────────────────
  const adminEmail = 'admin@medlocator.cm';
  const passwordHash = await bcrypt.hash('Admin@123', 10);

  const admin = await prisma.utilisateur.upsert({
    where: { email: adminEmail },
    update: {},
    create: {
      nom: 'Administrateur',
      prenom: 'MedLocator',
      email: adminEmail,
      passwordHash,
      role: 'admin',
      etat: 'actif',
      telephone: '+237600000000',
      administrateur: { create: { niveauAcces: 3 } },
    },
  });
  console.log(`  ✓ Admin : ${adminEmail} / Admin@123  (id=${admin.id})`);

  // ── Hôpitaux de Yaoundé (idempotent) ───────────────────────
  const existing = await prisma.etablissement.count();
  if (existing > 0) {
    console.log(`  ⏭  ${existing} établissement(s) déjà présents — seed hôpitaux ignoré.`);
    return;
  }

  const hopitaux = [
    {
      nom: 'Hôpital Central de Yaoundé',
      type: 'hopital',
      adresse: 'Rue de l’Hôpital, Centre-ville',
      quartier: 'Centre',
      latitude: 3.86670000,
      longitude: 11.51670000,
      services: [
        { nom: 'Urgences', typeService: 'urgences', litsTotal: 30, litsDisponibles: 8, litsOccupes: 20, litsMaintenance: 2 },
        { nom: 'Réanimation', typeService: 'reanimation', litsTotal: 12, litsDisponibles: 2, litsOccupes: 10, litsMaintenance: 0 },
        { nom: 'Chirurgie', typeService: 'chirurgie', litsTotal: 25, litsDisponibles: 6, litsOccupes: 18, litsMaintenance: 1 },
      ],
      specialistes: [
        { nom: 'Mbarga', prenom: 'Jean', specialite: 'Cardiologie' },
        { nom: 'Nkolo', prenom: 'Amina', specialite: 'Chirurgie générale' },
      ],
    },
    {
      nom: 'Hôpital Général de Yaoundé',
      type: 'hopital',
      adresse: 'Ngousso',
      quartier: 'Ngousso',
      latitude: 3.89700000,
      longitude: 11.54100000,
      services: [
        { nom: 'Urgences', typeService: 'urgences', litsTotal: 40, litsDisponibles: 12, litsOccupes: 26, litsMaintenance: 2 },
        { nom: 'Pédiatrie', typeService: 'pediatrie', litsTotal: 20, litsDisponibles: 5, litsOccupes: 15, litsMaintenance: 0 },
        { nom: 'Médecine générale', typeService: 'medecine_generale', litsTotal: 35, litsDisponibles: 10, litsOccupes: 24, litsMaintenance: 1 },
      ],
      specialistes: [
        { nom: 'Eko', prenom: 'Paul', specialite: 'Pédiatrie' },
        { nom: 'Fouda', prenom: 'Clarisse', specialite: 'Neurologie' },
      ],
    },
    {
      nom: 'CHU de Yaoundé',
      type: 'hopital',
      adresse: 'Melen',
      quartier: 'Melen',
      latitude: 3.84800000,
      longitude: 11.49000000,
      services: [
        { nom: 'Réanimation', typeService: 'reanimation', litsTotal: 15, litsDisponibles: 3, litsOccupes: 12, litsMaintenance: 0 },
        { nom: 'Maternité', typeService: 'maternite', litsTotal: 28, litsDisponibles: 9, litsOccupes: 18, litsMaintenance: 1 },
      ],
      specialistes: [
        { nom: 'Atangana', prenom: 'Marie', specialite: 'Gynécologie-Obstétrique' },
      ],
    },
    {
      nom: 'Hôpital de District de Biyem-Assi',
      type: 'centre_sante',
      adresse: 'Biyem-Assi',
      quartier: 'Biyem-Assi',
      latitude: 3.83300000,
      longitude: 11.48300000,
      services: [
        { nom: 'Urgences', typeService: 'urgences', litsTotal: 15, litsDisponibles: 4, litsOccupes: 10, litsMaintenance: 1 },
        { nom: 'Médecine générale', typeService: 'medecine_generale', litsTotal: 20, litsDisponibles: 7, litsOccupes: 13, litsMaintenance: 0 },
      ],
      specialistes: [
        { nom: 'Bella', prenom: 'Serge', specialite: 'Médecine générale' },
      ],
    },
  ];

  for (const h of hopitaux) {
    const { services, specialistes, ...etab } = h;
    await prisma.etablissement.create({
      data: {
        ...etab,
        etat: 'actif',
        services: { create: services.map((s) => ({ ...s, derniereMaj: new Date() })) },
        specialistes: { create: specialistes },
      },
    });
    console.log(`  ✓ ${h.nom} (${services.length} services, ${specialistes.length} spécialistes)`);
  }

  console.log('✅ Seed terminé.');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
