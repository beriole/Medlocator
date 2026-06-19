import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Bell, Check } from 'lucide-react';
import { useQueryClient } from '@tanstack/react-query';
import { formatDistanceToNow } from 'date-fns';
import { fr } from 'date-fns/locale';
import { useNotifications } from '../../hooks/useNotifications';
import { notificationsApi } from '../../api/interactions.api';

export default function NotificationBell() {
  const [open, setOpen] = useState(false);
  const qc = useQueryClient();
  const { data } = useNotifications();
  const notifications = data?.notifications || [];
  const nonLues = data?.nonLues || 0;

  const marquerTout = async () => {
    await notificationsApi.marquerToutLu();
    qc.invalidateQueries({ queryKey: ['notifications'] });
  };

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-label={`Notifications${nonLues ? ` (${nonLues} non lues)` : ''}`}
        className="relative grid h-9 w-9 place-items-center rounded-xl text-primary-600 transition-colors hover:bg-primary-50"
      >
        <Bell className="h-5 w-5" aria-hidden="true" />
        {nonLues > 0 && (
          <span className="absolute -right-0.5 -top-0.5 grid h-4 min-w-4 place-items-center rounded-full bg-status-plein px-1 text-[10px] font-bold text-white">
            {nonLues}
          </span>
        )}
      </button>

      <AnimatePresence>
        {open && (
          <>
            <div className="fixed inset-0 z-30" onClick={() => setOpen(false)} aria-hidden="true" />
            <motion.div
              initial={{ opacity: 0, y: 8, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 8, scale: 0.98 }}
              transition={{ duration: 0.15 }}
              className="card absolute right-0 z-40 mt-2 w-80 p-0"
            >
              <div className="flex items-center justify-between border-b border-line/70 px-4 py-3">
                <span className="font-semibold text-primary-800">Notifications</span>
                {nonLues > 0 && (
                  <button type="button" onClick={marquerTout} className="inline-flex items-center gap-1 text-xs font-medium text-accent hover:underline">
                    <Check className="h-3.5 w-3.5" aria-hidden="true" /> Tout lire
                  </button>
                )}
              </div>
              <div className="max-h-80 overflow-y-auto">
                {notifications.length === 0 ? (
                  <p className="px-4 py-8 text-center text-sm text-primary-500">Aucune notification.</p>
                ) : (
                  <ul className="divide-y divide-line/60">
                    {notifications.map((n) => (
                      <li key={n.id} className={`px-4 py-3 text-sm ${n.lu ? 'text-primary-600' : 'bg-primary-50/50 text-primary-800'}`}>
                        <p>{n.message}</p>
                        <p className="mt-0.5 text-xs text-primary-400">
                          {formatDistanceToNow(new Date(n.createdAt), { addSuffix: true, locale: fr })}
                        </p>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}
