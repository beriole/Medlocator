import { useEffect } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { getSocket } from '../api/socket';

// S'abonne aux mises à jour temps réel d'un établissement et synchronise
// le cache TanStack Query (les composants se re-rendent automatiquement).
export function useDisponibilite(etablissementId) {
  const qc = useQueryClient();

  useEffect(() => {
    if (!etablissementId) return;
    const socket = getSocket();

    const join = () => socket.emit('join:etablissement', { etablissement_id: etablissementId });
    join();
    socket.on('connect', join);

    const onUpdate = (data) => {
      // Met à jour le service concerné dans le cache, sans refetch.
      qc.setQueryData(['services', etablissementId], (old) =>
        Array.isArray(old)
          ? old.map((s) =>
              s.id === data.service_id
                ? { ...s, litsDisponibles: data.lits_disponibles, litsTotal: data.lits_total, statutService: data.statut }
                : s
            )
          : old
      );
    };

    const onSaturation = (data) => {
      if (data.etablissement_id === etablissementId) {
        toast(`⚠️ Service "${data.service}" en saturation`, { icon: '🔴' });
      }
    };

    socket.on('disponibilite:update', onUpdate);
    socket.on('alerte:saturation', onSaturation);

    return () => {
      socket.emit('leave:etablissement', { etablissement_id: etablissementId });
      socket.off('connect', join);
      socket.off('disponibilite:update', onUpdate);
      socket.off('alerte:saturation', onSaturation);
    };
  }, [etablissementId, qc]);
}
