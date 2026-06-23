<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class OperateurSante extends Model
{
    protected $table = 'operateur_sante';
    public $timestamps = false;
    public $incrementing = false;

    protected $fillable = [
        'id', 'etablissement_id', 'poste', 'valide', 'date_validation',
    ];

    protected $casts = [
        'valide' => 'boolean',
        'date_validation' => 'datetime',
    ];

    public function user(): BelongsTo { return $this->belongsTo(User::class, 'id'); }
    public function etablissement(): BelongsTo { return $this->belongsTo(Etablissement::class, 'etablissement_id'); }
    public function demandes(): HasMany { return $this->hasMany(Demande::class, 'operateur_id'); }
    public function annonces(): HasMany { return $this->hasMany(Annonce::class, 'operateur_id'); }
}
