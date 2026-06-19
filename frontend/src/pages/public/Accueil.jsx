import { Link } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import { useQuery } from '@tanstack/react-query';
import {
  Activity,
  MapPin,
  CalendarCheck,
  ShieldCheck,
  Cross,
  ArrowRight,
  Stethoscope,
  BedDouble,
  Clock,
} from 'lucide-react';
import { api } from '../../api/client';
import LitsBadge from '../../components/shared/LitsBadge';
import AnimatedNumber from '../../components/motion/AnimatedNumber';
import { Reveal, Stagger, HoverCard, itemVariants } from '../../components/motion/Motion';

/* ---------- En-tête ---------- */
function Navbar() {
  return (
    <motion.header
      initial={{ y: -24, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.5, ease: 'easeOut' }}
      className="glass sticky top-0 z-40 border-b border-line/60"
    >
      <nav className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4" aria-label="Principale">
        <Link to="/" className="flex items-center gap-2">
          <span className="grid h-9 w-9 place-items-center rounded-xl bg-teal-gradient text-white shadow-soft">
            <Cross className="h-5 w-5" aria-hidden="true" />
          </span>
          <span className="text-xl font-bold text-primary-800">MedLocator</span>
        </Link>
        <div className="flex items-center gap-2">
          <Link
            to="/connexion"
            className="rounded-xl px-4 py-2 text-sm font-semibold text-primary-700 transition-colors hover:bg-primary-50"
          >
            Connexion
          </Link>
          <Link
            to="/inscription"
            className="group inline-flex items-center gap-1.5 rounded-xl bg-accent px-4 py-2 text-sm font-semibold text-white shadow-soft transition-all hover:shadow-glow"
          >
            Créer un compte
            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
          </Link>
        </div>
      </nav>
    </motion.header>
  );
}

/* ---------- Statut live de l'API ---------- */
function StatutApi() {
  const { data, isLoading, isError } = useQuery({
    queryKey: ['health'],
    queryFn: async () => (await api.get('/health')).data,
    refetchInterval: 15000,
  });
  const ok = data?.status === 'ok';
  const color = isLoading ? 'bg-gray-400' : ok ? 'bg-status-dispo' : 'bg-status-plein';
  const label = isLoading ? 'Connexion…' : isError ? 'Service indisponible' : ok ? 'Service en ligne · temps réel' : 'Service dégradé';
  return (
    <div className="inline-flex items-center gap-2 rounded-full border border-line bg-surface/80 px-3 py-1 text-xs font-semibold text-primary-700 shadow-soft backdrop-blur">
      <span className={`h-2 w-2 rounded-full ${color} ${ok ? 'animate-pulse-ring' : ''}`} aria-hidden="true" />
      {label}
    </div>
  );
}

/* ---------- Panneau "live" flottant du hero ---------- */
const APERCU = [
  { nom: 'Urgences', hop: 'Hôpital Central', dispo: 8, total: 30 },
  { nom: 'Réanimation', hop: 'CHU Yaoundé', dispo: 3, total: 15 },
  { nom: 'Pédiatrie', hop: 'Hôpital Général', dispo: 0, total: 20 },
];

function LivePanel() {
  const reduce = useReducedMotion();
  return (
    <motion.div
      initial={reduce ? false : { opacity: 0, scale: 0.96, y: 20 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      transition={{ duration: 0.6, delay: 0.25, ease: [0.22, 1, 0.36, 1] }}
      className="relative"
    >
      <motion.div
        animate={reduce ? undefined : { y: [0, -8, 0] }}
        transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}
        className="card p-5"
      >
        <div className="mb-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="grid h-8 w-8 place-items-center rounded-lg bg-primary-50 text-primary-600">
              <Activity className="h-4 w-4" aria-hidden="true" />
            </span>
            <span className="text-sm font-semibold text-primary-800">Disponibilité en direct</span>
          </div>
          <span className="inline-flex items-center gap-1 text-[11px] font-medium text-primary-600">
            <Clock className="h-3 w-3" aria-hidden="true" /> maj. à l'instant
          </span>
        </div>
        <ul className="space-y-3">
          {APERCU.map((s, i) => (
            <motion.li
              key={s.nom}
              initial={reduce ? false : { opacity: 0, x: 12 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.5 + i * 0.12 }}
              className="flex items-center justify-between rounded-xl bg-primary-50/60 p-3"
            >
              <div>
                <p className="text-sm font-semibold text-primary-800">{s.nom}</p>
                <p className="text-xs text-primary-600">{s.hop}</p>
              </div>
              <LitsBadge disponibles={s.dispo} total={s.total} />
            </motion.li>
          ))}
        </ul>
      </motion.div>

      {/* Pastille flottante */}
      <motion.div
        animate={reduce ? undefined : { y: [0, 10, 0] }}
        transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut' }}
        className="absolute -bottom-5 -left-5 hidden items-center gap-2 rounded-2xl bg-surface p-3 shadow-card ring-1 ring-line sm:flex"
      >
        <span className="grid h-9 w-9 place-items-center rounded-xl bg-status-dispo/10 text-status-dispo">
          <BedDouble className="h-5 w-5" aria-hidden="true" />
        </span>
        <div>
          <p className="text-lg font-bold leading-none text-primary-800">
            <AnimatedNumber value={114} /> lits
          </p>
          <p className="text-[11px] text-primary-600">suivis en temps réel</p>
        </div>
      </motion.div>
    </motion.div>
  );
}

/* ---------- Hero ---------- */
function Hero() {
  const reduce = useReducedMotion();
  const words = 'Trouvez un lit ou un spécialiste disponible, en temps réel.'.split(' ');
  return (
    <section className="relative overflow-hidden">
      {/* Fond animé */}
      <div className="absolute inset-0 -z-10 bg-hero-mesh" aria-hidden="true" />
      <div
        className="absolute -left-24 top-10 -z-10 h-72 w-72 rounded-full bg-primary-300/30 blur-3xl animate-blob"
        aria-hidden="true"
      />
      <div
        className="absolute right-0 top-40 -z-10 h-72 w-72 rounded-full bg-accent/20 blur-3xl animate-blob"
        style={{ animationDelay: '4s' }}
        aria-hidden="true"
      />

      <div className="mx-auto grid max-w-6xl items-center gap-12 px-6 py-20 lg:grid-cols-2">
        <div>
          <StatutApi />
          <h1 className="mt-5 text-4xl font-bold leading-[1.1] tracking-tight text-primary-800 sm:text-5xl">
            {words.map((w, i) => (
              <motion.span
                key={i}
                initial={reduce ? false : { opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 + i * 0.06, ease: 'easeOut' }}
                className={`mr-2 inline-block ${/lit|spécialiste/.test(w) ? 'text-gradient' : ''}`}
              >
                {w}
              </motion.span>
            ))}
          </h1>
          <motion.p
            initial={reduce ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.6 }}
            className="mt-5 max-w-xl text-lg text-primary-600"
          >
            MedLocator centralise la disponibilité des lits hospitaliers et des spécialistes à Yaoundé,
            géolocalise les établissements et permet de prendre rendez-vous en ligne.
          </motion.p>
          <motion.div
            initial={reduce ? false : { opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.75 }}
            className="mt-8 flex flex-wrap gap-3"
          >
            <Link
              to="/inscription"
              className="group inline-flex items-center gap-2 rounded-xl bg-accent px-6 py-3 text-base font-semibold text-white shadow-soft transition-all hover:shadow-glow"
            >
              Commencer maintenant
              <ArrowRight className="h-5 w-5 transition-transform group-hover:translate-x-1" aria-hidden="true" />
            </Link>
            <Link
              to="/carte"
              className="inline-flex items-center gap-2 rounded-xl bg-surface px-6 py-3 text-base font-semibold text-primary-700 ring-1 ring-line transition-all hover:bg-primary-50 hover:shadow-soft"
            >
              <MapPin className="h-5 w-5" aria-hidden="true" /> Voir la carte
            </Link>
          </motion.div>
        </div>

        <LivePanel />
      </div>
    </section>
  );
}

/* ---------- Bandeau de stats ---------- */
const STATS = [
  { value: 4, suffix: '', label: 'Établissements', Icon: Cross },
  { value: 114, suffix: '', label: 'Lits suivis', Icon: BedDouble },
  { value: 6, suffix: '', label: 'Spécialistes', Icon: Stethoscope },
  { value: 24, suffix: '/7', label: 'Temps réel', Icon: Clock },
];

function Stats() {
  return (
    <section className="mx-auto max-w-6xl px-6">
      <Stagger className="grid grid-cols-2 gap-4 rounded-3xl bg-teal-gradient p-8 shadow-card sm:grid-cols-4">
        {STATS.map(({ value, suffix, label, Icon }) => (
          <motion.div key={label} variants={itemVariants} className="text-center text-white">
            <Icon className="mx-auto mb-2 h-6 w-6 opacity-80" aria-hidden="true" />
            <p className="text-3xl font-bold">
              <AnimatedNumber value={value} />
              {suffix}
            </p>
            <p className="mt-1 text-sm text-white/80">{label}</p>
          </motion.div>
        ))}
      </Stagger>
    </section>
  );
}

/* ---------- Fonctionnalités ---------- */
const FEATURES = [
  { Icon: Activity, titre: 'Disponibilité temps réel', desc: 'Le nombre de lits libres par service, mis à jour instantanément par les hôpitaux.' },
  { Icon: MapPin, titre: 'Géolocalisation', desc: 'Trouvez l’établissement le plus proche disposant de lits ou du spécialiste recherché.' },
  { Icon: CalendarCheck, titre: 'Rendez-vous en ligne', desc: 'Prenez rendez-vous avec un spécialiste et suivez l’état de vos demandes.' },
];

function Features() {
  return (
    <section className="mx-auto max-w-6xl px-6 py-20">
      <Reveal className="mx-auto mb-12 max-w-2xl text-center">
        <h2 className="text-3xl font-bold text-primary-800">Une réponse à chaque urgence</h2>
        <p className="mt-3 text-primary-600">Pensé pour orienter vite, sans déplacement inutile.</p>
      </Reveal>
      <Stagger className="grid gap-6 sm:grid-cols-3">
        {FEATURES.map(({ Icon, titre, desc }) => (
          <HoverCard key={titre} className="card group p-6">
            <span className="mb-4 grid h-12 w-12 place-items-center rounded-2xl bg-primary-50 text-primary-600 transition-colors group-hover:bg-teal-gradient group-hover:text-white">
              <Icon className="h-6 w-6" aria-hidden="true" />
            </span>
            <h3 className="text-lg font-semibold text-primary-800">{titre}</h3>
            <p className="mt-2 text-sm leading-relaxed text-primary-600">{desc}</p>
          </HoverCard>
        ))}
      </Stagger>
    </section>
  );
}

/* ---------- Comment ça marche ---------- */
const STEPS = [
  { n: 1, titre: 'Recherchez', desc: 'Filtrez par service, spécialité ou proximité.' },
  { n: 2, titre: 'Comparez en direct', desc: 'Visualisez les lits disponibles et les statuts en temps réel.' },
  { n: 3, titre: 'Réservez', desc: 'Prenez rendez-vous et recevez la confirmation.' },
];

function HowItWorks() {
  return (
    <section className="border-y border-line/60 bg-surface/60">
      <div className="mx-auto max-w-6xl px-6 py-20">
        <Reveal className="mb-12 text-center">
          <h2 className="text-3xl font-bold text-primary-800">Comment ça marche</h2>
        </Reveal>
        <Stagger className="grid gap-6 sm:grid-cols-3">
          {STEPS.map((s) => (
            <motion.div key={s.n} variants={itemVariants} className="relative pl-14">
              <span className="absolute left-0 top-0 grid h-10 w-10 place-items-center rounded-2xl bg-teal-gradient text-lg font-bold text-white shadow-soft">
                {s.n}
              </span>
              <h3 className="text-lg font-semibold text-primary-800">{s.titre}</h3>
              <p className="mt-1 text-sm text-primary-600">{s.desc}</p>
            </motion.div>
          ))}
        </Stagger>
      </div>
    </section>
  );
}

/* ---------- Page ---------- */
export default function Accueil() {
  return (
    <div className="min-h-full">
      <Navbar />
      <Hero />
      <Stats />
      <Features />
      <HowItWorks />

      <section className="mx-auto max-w-6xl px-6 py-16">
        <Reveal className="flex flex-col items-center gap-3 rounded-3xl bg-surface p-10 text-center shadow-soft ring-1 ring-line">
          <ShieldCheck className="h-8 w-8 text-primary-600" aria-hidden="true" />
          <h2 className="text-2xl font-bold text-primary-800">Des données fiables, validées par les établissements</h2>
          <p className="max-w-xl text-primary-600">Accès sécurisé · Conçu pour Yaoundé · Disponible 24h/24.</p>
          <Link
            to="/inscription"
            className="mt-2 inline-flex items-center gap-2 rounded-xl bg-accent px-6 py-3 font-semibold text-white shadow-soft transition-all hover:shadow-glow"
          >
            Créer un compte gratuit <ArrowRight className="h-5 w-5" aria-hidden="true" />
          </Link>
        </Reveal>
      </section>

      <footer className="border-t border-line/60 py-8 text-center text-xs text-primary-600">
        © {new Date().getFullYear()} MedLocator — IAI-Cameroun · UNIVERS BINAIRE SARL
      </footer>
    </div>
  );
}
