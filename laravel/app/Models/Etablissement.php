<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Etablissement extends Model
{
    protected $table = 'etablissement';

    protected $fillable = [
        'nom', 'type', 'adresse', 'quartier', 'email', 'telephone',
        'latitude', 'longitude', 'etat', 'logo', 'description',
    ];

    protected $casts = [
        'latitude' => 'decimal:8',
        'longitude' => 'decimal:8',
    ];

    public const TYPES = ['hopital', 'clinique', 'centre_sante', 'urgences'];

    public function services(): HasMany { return $this->hasMany(Service::class, 'etablissement_id'); }
    public function specialistes(): HasMany { return $this->hasMany(Specialiste::class, 'etablissement_id'); }
    public function operateurs(): HasMany { return $this->hasMany(OperateurSante::class, 'etablissement_id'); }
    public function rendezvous(): HasMany { return $this->hasMany(Rendezvous::class, 'etablissement_id'); }
    public function commentaires(): HasMany { return $this->hasMany(Commentaire::class, 'etablissement_id'); }

    public function getLitsDisponiblesAttribute(): int
    {
        return (int) $this->services->sum('lits_disponibles');
    }

    public function getLitsTotalAttribute(): int
    {
        return (int) $this->services->sum('lits_total');
    }

    public function getNoteMoyenneAttribute(): ?float
    {
        $notes = $this->commentaires->whereNotNull('note');
        return $notes->count() ? round($notes->avg('note'), 1) : null;
    }

    /** Statut global de disponibilité : ok | warn | full */
    public function getStatutDispoAttribute(): string
    {
        $dispo = $this->lits_disponibles;
        $total = $this->lits_total;
        if ($dispo <= 0) return 'full';
        if ($total > 0 && $dispo / max($total, 1) < 0.2) return 'warn';
        return 'ok';
    }
}
