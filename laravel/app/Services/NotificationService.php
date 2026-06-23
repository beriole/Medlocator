<?php

namespace App\Services;

use App\Events\NouvelleNotification;
use App\Models\Notification;

class NotificationService
{
    /**
     * Crée une notification pour un utilisateur et la diffuse en temps réel.
     */
    public function envoyer(int $userId, string $type, string $message, array $data = []): Notification
    {
        $notification = Notification::create([
            'user_id' => $userId,
            'type' => $type,
            'message' => $message,
            'data' => $data ?: null,
            'lu' => false,
        ]);

        // Diffusion temps réel (Reverb) — silencieuse si le broadcasting est indisponible.
        try {
            broadcast(new NouvelleNotification($notification));
        } catch (\Throwable $e) {
            report($e);
        }

        return $notification;
    }
}
