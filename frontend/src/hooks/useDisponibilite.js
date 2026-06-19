import { useEffect, useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { getSocket } from '../api/socket';

// S'abonne aux mises à jour temps réel d'un établissement, synchronise le
// cache TanStack Query, et expose l'état de connexion du socket.
export function useDisponibilite(etablissementId) {
  const qc = useQueryClient();
  const [connected, setConnected] = useState(false);

  useEffect(() => {
    if (!etablissementId) return;
    const socket = getSocket();

    const join = () => socket.emit('join:etablissement', { etablissement_id: etablissementId });
    const onConnect = () => { setConnected(true); join(); };
    const onDisconnect = () => setConnected(false);

    // Si déjà connecté au moment du montage, on rejoint tout de suite.
    if (socket.connected) onConnect();
    socket.on('connect', onConnect);
    socket.on('disconnect', onDisconnect);

    const onUpdate = (data) => {
      if (Number(data.etablissement_id) !== Number(etablissementId)) return;
      // Patch instantané du cache…
      qc.setQueryData(['services', etablissementId], (old) =>
        Array.isArray(old)
          ? old.map((s) =>
              s.id === data.service_id
                ? { ...s, litsDisponibles: data.lits_disponibles, litsTotal: data.lits_total, statutService: data.statut }
                : s
            )
          : old
      );
      // …puis refetch d'autorité (garantit la cohérence complète).
      qc.invalidateQueries({ queryKey: ['services', etablissementId] });
    };

    const onSaturation = (data) => {
      if (Number(data.etablissement_id) === Number(etablissementId)) {
        toast(`Service "${data.service}" en saturation`, { icon: '🔴' });
      }
    };

    socket.on('disponibilite:update', onUpdate);
    socket.on('alerte:saturation', onSaturation);

    return () => {
      socket.emit('leave:etablissement', { etablissement_id: etablissementId });
      socket.off('connect', onConnect);
      socket.off('disconnect', onDisconnect);
      socket.off('disponibilite:update', onUpdate);
      socket.off('alerte:saturation', onSaturation);
    };
  }, [etablissementId, qc]);

  return { connected };
}
