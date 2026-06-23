<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\HasOne;
use Illuminate\Database\Eloquent\SoftDeletes;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;

class User extends Authenticatable
{
    use HasFactory, Notifiable, SoftDeletes;

    protected $fillable = [
        'nom', 'prenom', 'email', 'password',
        'role', 'etat', 'avatar', 'telephone',
    ];

    protected $hidden = ['password', 'remember_token'];

    protected function casts(): array
    {
        return [
            'email_verified_at' => 'datetime',
            'password' => 'hashed',
        ];
    }

    // ───────── Helpers de rôle ─────────
    public function isPatient(): bool { return $this->role === 'patient'; }
    public function isOperateur(): bool { return $this->role === 'operateur'; }
    public function isAdmin(): bool { return $this->role === 'admin'; }
    public function isActif(): bool { return $this->etat === 'actif'; }

    public function getNomCompletAttribute(): string
    {
        return trim(($this->prenom ?? '').' '.$this->nom);
    }

    public function getInitialesAttribute(): string
    {
        $p = mb_substr($this->prenom ?? '', 0, 1);
        $n = mb_substr($this->nom ?? '', 0, 1);
        return mb_strtoupper(($p.$n) ?: $n);
    }

    // ───────── Relations ─────────
    public function patient(): HasOne { return $this->hasOne(Patient::class, 'id'); }
    public function operateur(): HasOne { return $this->hasOne(OperateurSante::class, 'id'); }
    public function administrateur(): HasOne { return $this->hasOne(Administrateur::class, 'id'); }
    public function compte(): HasOne { return $this->hasOne(Compte::class); }
    public function notifs(): HasMany { return $this->hasMany(Notification::class); }
    public function paiements(): HasMany { return $this->hasMany(Paiement::class); }
}
