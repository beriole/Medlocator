<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Demande extends Model
{
    protected $table = 'demande';

    protected $fillable = [
        'patient_id', 'operateur_id', 'service_id',
        'objet', 'description', 'type_demande', 'statut',
    ];

    public const TYPES = ['lit', 'rendezvous', 'information', 'urgence'];
    public const STATUTS = ['en_attente', 'en_cours', 'validee', 'rejetee', 'annulee'];

    public function patient(): BelongsTo { return $this->belongsTo(Patient::class, 'patient_id'); }
    public function operateur(): BelongsTo { return $this->belongsTo(OperateurSante::class, 'operateur_id'); }
    public function service(): BelongsTo { return $this->belongsTo(Service::class, 'service_id'); }
}
