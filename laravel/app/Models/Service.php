<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Service extends Model
{
    protected $table = 'service';
    public $timestamps = false;

    protected $fillable = [
        'etablissement_id', 'nom', 'type_service', 'lits_total',
        'lits_disponibles', 'lits_occupes', 'lits_maintenance',
        'statut_service', 'derniere_maj',
    ];

    protected $casts = [
        'derniere_maj' => 'datetime',
        'created_at' => 'datetime',
    ];

    public const TYPES = ['urgences', 'reanimation', 'chirurgie', 'pediatrie', 'maternite', 'medecine_generale', 'autre'];

    public function etablissement(): BelongsTo { return $this->belongsTo(Etablissement::class, 'etablissement_id'); }
    public function infrastructures(): HasMany { return $this->hasMany(Infrastructure::class, 'service_id'); }
    public function historique(): HasMany { return $this->hasMany(DisponibiliteHistorique::class, 'service_id'); }
    public function commentaires(): HasMany { return $this->hasMany(Commentaire::class, 'service_id'); }
    public function demandes(): HasMany { return $this->hasMany(Demande::class, 'service_id'); }

    /** ok | warn | full */
    public function getStatutDispoAttribute(): string
    {
        if ($this->statut_service === 'ferme' || $this->lits_disponibles <= 0) return 'full';
        if ($this->statut_service === 'surcharge') return 'warn';
        if ($this->lits_total > 0 && $this->lits_disponibles / max($this->lits_total, 1) < 0.2) return 'warn';
        return 'ok';
    }
}
