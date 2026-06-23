# 🏥 MedLocator — version Laravel

Plateforme de **vérification en temps réel de la disponibilité des lits hospitaliers et des
spécialistes** à Yaoundé : géolocalisation, prise de rendez-vous, demandes, avis, annonces
boostées et paiement mobile (Fapshi).

> Réécriture complète en **Laravel 13 + Livewire + Tailwind** de l'application Node/React
> d'origine (qui reste dans `../backend` et `../frontend`).

## Stack

| Couche | Technologie |
|--------|-------------|
| Framework | **Laravel 13** (PHP 8.5) |
| UI | **Blade + Livewire**, **Tailwind CSS 3**, Alpine.js (via Livewire) |
| Auth | Laravel Breeze (sessions), rôles `patient` / `operateur` / `admin` |
| Base de données | MySQL / MariaDB (WAMP, port 3307) |
| Temps réel | **Laravel Reverb** + Laravel Echo (WebSockets) |
| Carte | **Leaflet** + OpenStreetMap |
| Paiement | API **Fapshi** (Orange Money / MTN MoMo) — mode simulation sans clés |
| Tests | **Pest** |
| Design system | « Trust & Authority » (santé) — teal `#0F766E` / bleu `#0369A1`, polices Lexend + Source Sans 3 |

## Prérequis

- PHP ≥ 8.3, Composer
- Node.js ≥ 20
- MySQL/MariaDB démarré (WAMP : service sur le **port 3307**)

## Installation

```bash
cd laravel
composer install
npm install

php artisan key:generate

# Base de données (crée les tables et seed)
php artisan migrate:fresh --seed
```

Le seed crée les hôpitaux de Yaoundé et 3 comptes de démonstration.

## Démarrage

```bash
# Terminal 1 — application
php artisan serve            # http://localhost:8000

# Terminal 2 — assets (dev)
npm run dev

# Terminal 3 — temps réel (optionnel, pour les notifications live)
php artisan reverb:start
```

> Le broadcasting est tolérant aux pannes : sans Reverb lancé, l'app fonctionne ; seules les
> mises à jour « live » sont désactivées.

## Comptes de démonstration

| Rôle | E-mail | Mot de passe |
|------|--------|--------------|
| Administrateur | `admin@medlocator.cm` | `Admin@123` |
| Patient | `patient@medlocator.cm` | `Patient@123` |
| Opérateur | `operateur@medlocator.cm` | `Operateur@123` |

## Fonctionnalités par rôle

- **Public** : landing, carte interactive des hôpitaux (Leaflet + géoloc), fiches
  établissements, annonces, inscription patient/opérateur.
- **Patient** : tableau de bord, recherche/filtres, détail établissement, prise de
  rendez-vous, demandes (lit/info/urgence), avis, carte.
- **Opérateur** : gestion de la disponibilité des lits (diffusée en temps réel), services,
  spécialistes, traitement des demandes, annonces + **boost payant (Fapshi)**, paiements.
- **Admin** : vue d'ensemble, CRUD établissements, validation des opérateurs, gestion des
  utilisateurs (blocage), modération des avis, suivi des paiements.

## Paiement Fapshi

Renseigner `FAPSHI_API_USER` / `FAPSHI_API_KEY` dans `.env` pour activer les paiements réels
(push USSD Mobile Money). Sans clés, le service bascule automatiquement en **mode simulation**
(le flux complet fonctionne en local).

## Tests

```bash
php artisan test
```

> Les tests utilisent la base MySQL `medlocator_test` (voir `phpunit.xml`).

## Architecture

```
laravel/
├── app/
│   ├── Models/            # 16 modèles Eloquent (User, Etablissement, Service…)
│   ├── Livewire/          # Pub / Patient / Operateur / Admin / Shared
│   ├── Services/          # DisponibiliteService, NotificationService, FapshiService
│   ├── Events/            # LitsMisAJour, NouvelleNotification (broadcast Reverb)
│   └── Http/Middleware/   # EnsureRole (role:patient|operateur|admin)
├── resources/views/
│   ├── components/        # layouts, stat-card, lits-badge, statut-pill, hospital-map…
│   └── livewire/          # vues des composants Livewire
└── database/
    ├── migrations/        # 17 tables (parité avec le schéma Prisma d'origine)
    └── seeders/           # EtablissementSeeder, ComptesSeeder
```
