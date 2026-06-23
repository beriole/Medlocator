<?php

namespace App\Livewire\Shared;

use App\Models\Notification;
use Livewire\Attributes\On;
use Livewire\Component;

class NotificationBell extends Component
{
    public bool $open = false;

    public function getNotificationsProperty()
    {
        return Notification::where('user_id', auth()->id())
            ->latest('created_at')
            ->limit(8)
            ->get();
    }

    public function getNonLusProperty(): int
    {
        return Notification::where('user_id', auth()->id())->where('lu', false)->count();
    }

    #[On('notification-recue')]
    public function rafraichir(): void
    {
        // Re-render déclenché par l'événement temps réel.
    }

    public function toutMarquerLu(): void
    {
        Notification::where('user_id', auth()->id())->where('lu', false)->update(['lu' => true]);
    }

    public function render()
    {
        return view('livewire.shared.notification-bell');
    }
}
