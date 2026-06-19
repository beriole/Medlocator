import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';
import { CheckCircle2, Ban, Undo2, Loader2, UserCog, Users, Clock, ShieldCheck } from 'lucide-react';
import DashboardLayout from '../../components/layout/DashboardLayout';
import StatCard from '../../components/shared/StatCard';
import { Stagger, itemVariants } from '../../components/motion/Motion';
import { adminApi } from '../../api/admin.api';

const ETAT_BADGE = {
  actif: 'bg-status-dispo/10 text-status-dispo',
  inactif: 'bg-status-tendu/10 text-status-tendu',
  bloque: 'bg-status-plein/10 text-status-plein',
};

function SkeletonRows({ n = 3 }) {
  return (
    <div className="space-y-3">
      {Array.from({ length: n }).map((_, i) => (
        <div key={i} className="h-12 shimmer rounded-xl" />
      ))}
    </div>
  );
}

function StatsRow() {
  const { data: users = [] } = useQuery({ queryKey: ['admin', 'users'], queryFn: () => adminApi.listUsers() });
  const { data: pending = [] } = useQuery({ queryKey: ['admin', 'pending'], queryFn: adminApi.pendingOperateurs });
  const actifs = users.filter((u) => u.etat === 'actif').length;
  return (
    <Stagger className="grid gap-4 sm:grid-cols-3">
      <StatCard Icon={Users} value={users.length} label="Comptes" tone="primary" />
      <StatCard Icon={ShieldCheck} value={actifs} label="Comptes actifs" tone="dispo" />
      <StatCard Icon={Clock} value={pending.length} label="Opérateurs en attente" tone="tendu" />
    </Stagger>
  );
}

function PendingOperateurs() {
  const qc = useQueryClient();
  const { data: pending = [], isLoading } = useQuery({ queryKey: ['admin', 'pending'], queryFn: adminApi.pendingOperateurs });

  const valider = useMutation({
    mutationFn: (id) => adminApi.validerOperateur(id),
    onSuccess: () => {
      toast.success('Opérateur validé et activé');
      qc.invalidateQueries({ queryKey: ['admin'] });
    },
    onError: (e) => toast.error(e.response?.data?.error || 'Échec de la validation'),
  });

  return (
    <motion.section variants={itemVariants} className="card p-6">
      <h2 className="mb-4 flex items-center gap-2 font-semibold text-primary-800">
        <UserCog className="h-5 w-5 text-primary-600" aria-hidden="true" />
        Opérateurs en attente
        {pending.length > 0 && (
          <span className="rounded-full bg-status-tendu px-2 py-0.5 text-xs font-semibold text-white">{pending.length}</span>
        )}
      </h2>
      {isLoading ? (
        <SkeletonRows />
      ) : pending.length === 0 ? (
        <p className="py-6 text-center text-sm text-primary-500">Aucun opérateur en attente. 🎉</p>
      ) : (
        <ul className="divide-y divide-line/70">
          {pending.map((u) => (
            <motion.li
              key={u.id}
              layout
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0, height: 0 }}
              className="flex items-center justify-between py-3"
            >
              <div>
                <p className="font-medium text-primary-800">{u.nom}</p>
                <p className="text-sm text-primary-600">
                  {u.email} · établissement #{u.operateur?.etablissementId}
                  {u.operateur?.poste ? ` · ${u.operateur.poste}` : ''}
                </p>
              </div>
              <button
                type="button"
                onClick={() => valider.mutate(u.id)}
                disabled={valider.isPending}
                className="inline-flex items-center gap-1.5 rounded-xl bg-status-dispo px-3 py-1.5 text-sm font-semibold text-white shadow-soft transition-all hover:shadow-glow active:scale-[0.98] disabled:opacity-50"
              >
                <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                Valider
              </button>
            </motion.li>
          ))}
        </ul>
      )}
    </motion.section>
  );
}

function UsersTable() {
  const qc = useQueryClient();
  const { data: users = [], isLoading } = useQuery({ queryKey: ['admin', 'users'], queryFn: () => adminApi.listUsers() });

  const setEtat = useMutation({
    mutationFn: ({ id, etat }) => adminApi.setEtat(id, etat),
    onSuccess: () => {
      toast.success('Compte mis à jour');
      qc.invalidateQueries({ queryKey: ['admin'] });
    },
    onError: (e) => toast.error(e.response?.data?.error || 'Action impossible'),
  });

  return (
    <motion.section variants={itemVariants} className="card p-6">
      <h2 className="mb-4 font-semibold text-primary-800">Comptes utilisateurs</h2>
      {isLoading ? (
        <SkeletonRows n={4} />
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-line/70 text-xs uppercase tracking-wide text-primary-500">
                <th scope="col" className="py-2 pr-4">Nom</th>
                <th scope="col" className="py-2 pr-4">Email</th>
                <th scope="col" className="py-2 pr-4">Rôle</th>
                <th scope="col" className="py-2 pr-4">État</th>
                <th scope="col" className="py-2">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line/70">
              {users.map((u) => (
                <tr key={u.id} className="transition-colors hover:bg-primary-50/50">
                  <td className="py-2.5 pr-4 font-medium text-primary-800">{u.nom}</td>
                  <td className="py-2.5 pr-4 text-primary-600">{u.email}</td>
                  <td className="py-2.5 pr-4 text-primary-600">{u.role}</td>
                  <td className="py-2.5 pr-4">
                    <span className={`rounded-full px-2 py-0.5 text-xs font-semibold ${ETAT_BADGE[u.etat]}`}>{u.etat}</span>
                  </td>
                  <td className="py-2.5">
                    {u.role !== 'admin' &&
                      (u.etat === 'bloque' ? (
                        <button
                          type="button"
                          onClick={() => setEtat.mutate({ id: u.id, etat: 'actif' })}
                          className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-semibold text-status-dispo transition-colors hover:bg-status-dispo/10"
                        >
                          <Undo2 className="h-3.5 w-3.5" aria-hidden="true" /> Débloquer
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setEtat.mutate({ id: u.id, etat: 'bloque' })}
                          className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-semibold text-status-plein transition-colors hover:bg-status-plein/10"
                        >
                          <Ban className="h-3.5 w-3.5" aria-hidden="true" /> Bloquer
                        </button>
                      ))}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </motion.section>
  );
}

export default function AdminDashboard() {
  return (
    <DashboardLayout title="Administration" subtitle="Pilotez la plateforme MedLocator.">
      <StatsRow />
      <Stagger className="mt-6 space-y-6">
        <PendingOperateurs />
        <UsersTable />
      </Stagger>
    </DashboardLayout>
  );
}
