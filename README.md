# 🏥 MedLocator

Plateforme de **vérification en temps réel de la disponibilité des lits hospitaliers et des spécialistes** à Yaoundé, avec géolocalisation, prise de rendez-vous et paiement mobile (Fapshi).

> Projet de stage L2 — IAI-Cameroun · UNIVERS BINAIRE SARL, Yaoundé.

## ⭐ Version Laravel (recommandée) — `laravel/`

L'application a été **entièrement réécrite en Laravel 13 + Livewire + Tailwind** avec un design
soigné (design system santé « Trust & Authority »). C'est la version active.

➡️ **Voir [`laravel/README.md`](laravel/README.md)** pour l'installation et le démarrage.

```bash
cd laravel && composer install && npm install
php artisan migrate:fresh --seed
php artisan serve   # http://localhost:8000
```

Les dossiers `backend/` (Node/Express/Prisma) et `frontend/` (React/Vite) ci-dessous
correspondent à la **version d'origine**, conservée pour référence.

---

## Version d'origine (Node + React)

## Stack

| Couche | Technologie |
|--------|-------------|
| Backend | Node.js 20, Express, Prisma ORM, Socket.io (temps réel) |
| Base de données | MariaDB / MySQL (WAMP) |
| Auth | JWT (access + refresh), bcrypt |
| Paiement | API **Fapshi** (Orange Money / MTN MoMo via agrégateur) |
| Frontend | React 19 + Vite, TailwindCSS, TanStack Query, Zustand, React Router |
| Carte | **Leaflet** + OpenStreetMap |
| Design system | « Accessible & Ethical » (teal/bleu, WCAG, statuts vert/ambre/rouge) |

## Prérequis

- Node.js ≥ 20
- WAMP avec MariaDB démarré (le service `wampmariadb64` écoute sur le **port 3307**)

## Démarrage

### 1. Base de données
La base `medlocator` est déjà créée. Pour la recréer :
```sql
CREATE DATABASE IF NOT EXISTS medlocator CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

### 2. Backend
```bash
cd backend
cp .env.example .env        # ajuster DATABASE_URL si besoin (port 3307)
npm install
npx prisma migrate dev      # crée les tables
npm run db:seed             # admin + hôpitaux de Yaoundé
npm run dev                 # http://localhost:5000
```
Health check : http://localhost:5000/api/health

**Compte admin par défaut** : `admin@medlocator.cm` / `Admin@123`

### 3. Frontend
```bash
cd frontend
npm install
npm run dev                 # http://localhost:5173
```
Le proxy Vite relaie `/api` et `/socket.io` vers le backend.

## Structure

```
MedLocator/
├── backend/        # API Express + Prisma + Socket.io
│   ├── prisma/     # schema.prisma, migrations, seed.js
│   └── src/        # config, routes, controllers, services, middlewares
└── frontend/       # React + Vite
    └── src/        # pages, components, api, stores, hooks
```

## Avancement (plan en 6 phases)

- [x] **Phase 0** — Setup, BDD (17 modèles Prisma), scaffolding backend/frontend, design system
- [ ] **Phase 1** — Authentification & gestion des comptes (JWT, rôles)
- [ ] **Phase 2** — Gestion hospitalière (admin + opérateur, disponibilité temps réel)
- [ ] **Phase 3** — Parcours patient (consultation, recherche, RDV, demandes)
- [ ] **Phase 4** — Géolocalisation & carte interactive (Leaflet)
- [ ] **Phase 5** — Paiement (Fapshi), notifications, annonces boostées
- [ ] **Phase 6** — Tests, sécurité, déploiement
