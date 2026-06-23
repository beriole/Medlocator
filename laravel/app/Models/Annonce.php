<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Annonce extends Model
{
    protected $table = 'annonces';

    protected $fillable = [
        'operateur_id', 'titre', 'description', 'fichier',
        'type_annonce', 'is_boostee', 'boost_expire', 'visible',
    ];

    protected $casts = [
        'is_boostee' => 'boolean',
        'visible' => 'boolean',
        'boost_expire' => 'datetime',
    ];

    public const TYPES = ['recrutement', 'information', 'evenement', 'urgence'];

    public function operateur(): BelongsTo { return $this->belongsTo(OperateurSante::class, 'operateur_id'); }

    public function getEstBoosteeAttribute(): bool
    {
        return $this->is_boostee && $this->boost_expire && $this->boost_expire->isFuture();
    }

    public function scopeVisibles($q) { return $q->where('visible', true); }
}
