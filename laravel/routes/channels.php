<?php

use Illuminate\Support\Facades\Broadcast;

Broadcast::channel('App.Models.User.{id}', function ($user, $id) {
    return (int) $user->id === (int) $id;
});

// Canal privé de notifications par utilisateur (NouvelleNotification).
Broadcast::channel('utilisateur.{id}', function ($user, $id) {
    return (int) $user->id === (int) $id;
});
