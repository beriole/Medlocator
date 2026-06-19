import { useQuery } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';
import { Receipt, CreditCard, Info } from 'lucide-react';
import DashboardLayout from '../../components/layout/DashboardLayout';
import StatCard from '../../components/shared/StatCard';
import { Stagger, itemVariants } from '../../components/motion/Motion';
import { paiementsApi } from '../../api/business.api';

const STATUT = {
  valide: 'bg-status-dispo/10 text-status-dispo',
  en_attente: 'bg-status-tendu/10 text-status-tendu',
  echoue: 'bg-status-plein/10 text-status-plein',
  rembourse: 'bg-muted text-primary-600',
};
const OBJET = { boost_annonce: 'Boost d’annonce', boost_compte: 'Boost de compte', rendezvous: 'Rendez-vous' };

export default function OperateurPaiements() {
  const { data, isLoading } = useQuery({ queryKey: ['paiements'], queryFn: paiementsApi.list });
  const paiements = data?.paiements || [];
  const total = paiements.filter((p) => p.statut === 'valide').reduce((n, p) => n + Number(p.montant), 0);

  return (
    <DashboardLayout title="Paiements" subtitle="Historique de vos transactions.">
      {data?.fapshi === 'simulation' && (
        <div className="mb-6 flex items-center gap-2 rounded-xl bg-accent/10 px-4 py-3 text-sm text-accent">
          <Info className="h-4 w-4" aria-hidden="true" />
          Mode simulation Fapshi actif — renseignez les clés API pour activer les paiements réels.
        </div>
      )}

      <Stagger className="mb-8 grid gap-4 sm:grid-cols-2">
        <StatCard Icon={CreditCard} value={paiements.length} label="Transactions" tone="primary" />
        <StatCard Icon={Receipt} value={`${total.toLocaleString('fr-FR')} FCFA`} label="Total validé" tone="dispo" />
      </Stagger>

      {isLoading ? (
        <div className="h-40 shimmer rounded-2xl" />
      ) : paiements.length === 0 ? (
        <div className="card p-12 text-center text-primary-600">Aucune transaction pour le moment.</div>
      ) : (
        <div className="card overflow-x-auto p-2">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-line/70 text-xs uppercase tracking-wide text-primary-500">
                <th className="px-3 py-2">Date</th>
                <th className="px-3 py-2">Objet</th>
                <th className="px-3 py-2">Montant</th>
                <th className="px-3 py-2">Moyen</th>
                <th className="px-3 py-2">Statut</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line/70">
              {paiements.map((p) => (
                <motion.tr key={p.id} variants={itemVariants} initial="hidden" animate="show">
                  <td className="px-3 py-2.5 text-primary-600">{format(new Date(p.createdAt), 'd MMM yyyy HH:mm', { locale: fr })}</td>
                  <td className="px-3 py-2.5 font-medium text-primary-800">{OBJET[p.objetType] || p.objetType}</td>
                  <td className="px-3 py-2.5 font-semibold text-primary-800">{Number(p.montant).toLocaleString('fr-FR')} {p.devise}</td>
                  <td className="px-3 py-2.5 capitalize text-primary-600">{p.moyenPaiement}</td>
                  <td className="px-3 py-2.5">
                    <span className={`rounded-full px-2 py-0.5 text-xs font-semibold ${STATUT[p.statut]}`}>{p.statut.replace('_', ' ')}</span>
                  </td>
                </motion.tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </DashboardLayout>
  );
}
