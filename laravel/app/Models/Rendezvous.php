<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Rendezvous extends Model
{
    protected $table = 'rendezvous';

    protected $fillable = [
        'patient_id', 'specialiste_id', 'etablissement_id',
        'objet', 'date_rdv', 'statut', 'notes',
    ];

    protected $casts = ['date_rdv' => 'datetime'];

    public const STATUTS = ['en_attente', 'confirme', 'annule', 'effectue'];

    public function patient(): BelongsTo { return $this->belongsTo(Patient::class, 'patient_id'); }
    public function specialiste(): BelongsTo { return $this->belongsTo(Specialiste::class, 'specialiste_id'); }
    public function etablissement(): BelongsTo { return $this->belongsTo(Etablissement::class, 'etablissement_id'); }
}
