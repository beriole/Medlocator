import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { CheckCircle2, Ban, Undo2, Loader2, UserCog } from 'lucide-react';
import DashboardLayout from '../../components/layout/DashboardLayout';
import { adminApi } from '../../api/admin.api';

const ETAT_BADGE = {
  actif: 'bg-status-dispo text-white',
  inactif: 'bg-status-tendu text-white',
  bloque: 'bg-status-plein text-white',
};

function PendingOperateurs() {
  const qc = useQueryClient();
  const { data: pending = [], isLoading } = useQuery({
    queryKey: ['admin', 'pending'],
    queryFn: adminApi.pendingOperateurs,
  });

  const valider = useMutation({
    mutationFn: (id) => adminApi.validerOperateur(id),
    onSuccess: () => {
      toast.success('Opérateur validé et activé');
      qc.invalidateQueries({ queryKey: ['admin'] });
    },
    onError: (e) => toast.error(e.response?.data?.error || 'Échec de la validation'),
  });

  return (
    <section className="rounded-2xl bg-surface p-6 shadow-sm ring-1 ring-line">
      <h2 className="mb-4 flex items-center gap-2 font-semibold text-primary-900">
        <UserCog className="h-5 w-5 text-primary-600" aria-hidden="true" />
        Opérateurs en attente de validation
        {pending.length > 0 && (
          <span className="rounded-full bg-status-tendu px-2 py-0.5 text-xs font-semibold text-white">
            {pending.length}
          </span>
        )}
      </h2>
      {isLoading ? (
        <Loader2 className="h-5 w-5 animate-spin text-primary-600" aria-label="Chargement" />
      ) : pending.length === 0 ? (
        <p className="text-sm text-primary-700">Aucun opérateur en attente.</p>
      ) : (
        <ul className="divide-y divide-line">
          {pending.map((u) => (
            <li key={u.id} className="flex items-center justify-between py-3">
              <div>
                <p className="font-medium text-primary-900">{u.nom}</p>
                <p className="text-sm text-primary-700">
                  {u.email} · établissement #{u.operateur?.etablissementId}
                  {u.operateur?.poste ? ` · ${u.operateur.poste}` : ''}
                </p>
              </div>
              <button
                type="button"
                onClick={() => valider.mutate(u.id)}
                disabled={valider.isPending}
                className="inline-flex items-center gap-1.5 rounded-lg bg-status-dispo px-3 py-1.5 text-sm font-semibold text-white transition-colors duration-200 hover:opacity-90 disabled:opacity-50"
              >
                <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                Valider
              </button>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

function UsersTable() {
  const qc = useQueryClient();
  const { data: users = [], isLoading } = useQuery({
    queryKey: ['admin', 'users'],
    queryFn: () => adminApi.listUsers(),
  });

  const setEtat = useMutation({
    mutationFn: ({ id, etat }) => adminApi.setEtat(id, etat),
    onSuccess: () => {
      toast.success('Compte mis à jour');
      qc.invalidateQueries({ queryKey: ['admin'] });
    },
    onError: (e) => toast.error(e.response?.data?.error || 'Action impossible'),
  });

  return (
    <section className="rounded-2xl bg-surface p-6 shadow-sm ring-1 ring-line">
      <h2 className="mb-4 font-semibold text-primary-900">Comptes utilisateurs</h2>
      {isLoading ? (
        <Loader2 className="h-5 w-5 animate-spin text-primary-600" aria-label="Chargement" />
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-line text-xs uppercase tracking-wide text-primary-700">
                <th scope="col" className="py-2 pr-4">Nom</th>
                <th scope="col" className="py-2 pr-4">Email</th>
                <th scope="col" className="py-2 pr-4">Rôle</th>
                <th scope="col" className="py-2 pr-4">État</th>
                <th scope="col" className="py-2">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {users.map((u) => (
                <tr key={u.id}>
                  <td className="py-2.5 pr-4 font-medium text-primary-900">{u.nom}</td>
                  <td className="py-2.5 pr-4 text-primary-700">{u.email}</td>
                  <td className="py-2.5 pr-4 text-primary-700">{u.role}</td>
                  <td className="py-2.5 pr-4">
                    <span className={`rounded-full px-2 py-0.5 text-xs font-semibold ${ETAT_BADGE[u.etat]}`}>
                      {u.etat}
                    </span>
                  </td>
                  <td className="py-2.5">
                    {u.role !== 'admin' &&
                      (u.etat === 'bloque' ? (
                        <button
                          type="button"
                          onClick={() => setEtat.mutate({ id: u.id, etat: 'actif' })}
                          className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-semibold text-status-dispo hover:bg-muted"
                        >
                          <Undo2 className="h-3.5 w-3.5" aria-hidden="true" /> Débloquer
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setEtat.mutate({ id: u.id, etat: 'bloque' })}
                          className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-semibold text-status-plein hover:bg-muted"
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
    </section>
  );
}

export default function AdminDashboard() {
  return (
    <DashboardLayout title="Administration">
      <div className="space-y-6">
        <PendingOperateurs />
        <UsersTable />
      </div>
    </DashboardLayout>
  );
}
