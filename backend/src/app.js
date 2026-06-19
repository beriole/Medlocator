import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import rateLimit from 'express-rate-limit';

import { prisma } from './config/database.js';
import authRoutes from './routes/auth.routes.js';
import adminRoutes from './routes/admin.routes.js';
import etablissementsRoutes from './routes/etablissements.routes.js';
import servicesRoutes from './routes/services.routes.js';
import specialistesRoutes from './routes/specialistes.routes.js';
import infrastructuresRoutes from './routes/infrastructures.routes.js';
import rendezvousRoutes from './routes/rendezvous.routes.js';
import demandesRoutes from './routes/demandes.routes.js';
import commentairesRoutes from './routes/commentaires.routes.js';
import notificationsRoutes from './routes/notifications.routes.js';
import annoncesRoutes from './routes/annonces.routes.js';
import paiementsRoutes from './routes/paiements.routes.js';

const app = express();

// ── Middlewares globaux ──────────────────────────────────────
app.use(helmet());
app.use(
  cors({
    origin: process.env.FRONTEND_URL || 'http://localhost:5173',
    credentials: true,
  })
);
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
if (process.env.NODE_ENV !== 'test') app.use(morgan('dev'));

// Limitation de débit sur l'API (anti-bruteforce / abus).
app.use(
  '/api',
  rateLimit({ windowMs: 15 * 60 * 1000, max: 300, standardHeaders: true, legacyHeaders: false })
);

// ── Health check (vérifie aussi la connexion BDD) ────────────
app.get('/api/health', async (req, res) => {
  try {
    await prisma.$queryRaw`SELECT 1`;
    res.json({ status: 'ok', db: 'up', timestamp: new Date().toISOString() });
  } catch (err) {
    res.status(503).json({ status: 'degraded', db: 'down', error: err.message });
  }
});

// ── Routes métier ────────────────────────────────────────────
app.use('/api/auth', authRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/etablissements', etablissementsRoutes);
app.use('/api/services', servicesRoutes);
app.use('/api/specialistes', specialistesRoutes);
app.use('/api/infrastructures', infrastructuresRoutes);
app.use('/api/rendezvous', rendezvousRoutes);
app.use('/api/demandes', demandesRoutes);
app.use('/api/commentaires', commentairesRoutes);
app.use('/api/notifications', notificationsRoutes);
app.use('/api/annonces', annoncesRoutes);
app.use('/api/paiements', paiementsRoutes);

// ── 404 ──────────────────────────────────────────────────────
app.use((req, res) => {
  res.status(404).json({ error: 'Ressource introuvable' });
});

// ── Gestionnaire d'erreurs global ────────────────────────────
// eslint-disable-next-line no-unused-vars
app.use((err, req, res, next) => {
  console.error(err);
  res.status(err.status || 500).json({ error: err.message || 'Erreur interne du serveur' });
});

export default app;
