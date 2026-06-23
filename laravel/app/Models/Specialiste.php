<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\SoftDeletes;

class Specialiste extends Model
{
    use SoftDeletes;

    protected $table = 'specialistes';
    const UPDATED_AT = null;

    protected $fillable = [
        'etablissement_id', 'nom', 'prenom', 'specialite', 'email',
        'telephone', 'statut', 'photo', 'jours_consultation',
    ];

    protected $casts = [
        'jours_consultation' => 'array',
        'created_at' => 'datetime',
    ];

    public const STATUTS = ['disponible', 'indisponible', 'en_consultation', 'conge'];

    public function etablissement(): BelongsTo { return $this->belongsTo(Etablissement::class, 'etablissement_id'); }
    public function rendezvous(): HasMany { return $this->hasMany(Rendezvous::class, 'specialiste_id'); }
    public function commentaires(): HasMany { return $this->hasMany(Commentaire::class, 'specialiste_id'); }

    public function getNomCompletAttribute(): string
    {
        return trim('Dr '.($this->prenom ?? '').' '.$this->nom);
    }
}
