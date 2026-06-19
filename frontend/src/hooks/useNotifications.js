import { useEffect } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { notificationsApi } from '../api/interactions.api';
import { getSocket } from '../api/socket';
import { useAuthStore } from '../stores/authStore';

// Récupère les notifications + écoute les nouvelles en temps réel (room user:<id>).
export function useNotifications() {
  const qc = useQueryClient();
  const userId = useAuthStore((s) => s.user?.id);

  const query = useQuery({
    queryKey: ['notifications'],
    queryFn: notificationsApi.list,
    enabled: !!userId,
  });

  useEffect(() => {
    if (!userId) return;
    const socket = getSocket();
    const join = () => socket.emit('join:user', { utilisateur_id: userId });
    if (socket.connected) join();
    socket.on('connect', join);

    const onNotif = (n) => {
      toast(n.message, { icon: '🔔' });
      qc.invalidateQueries({ queryKey: ['notifications'] });
      // Une notif de RDV/demande peut concerner d'autres listes.
      qc.invalidateQueries({ queryKey: ['rendezvous'] });
    };
    socket.on('notification:new', onNotif);

    return () => {
      socket.off('connect', join);
      socket.off('notification:new', onNotif);
    };
  }, [userId, qc]);

  return query;
}
