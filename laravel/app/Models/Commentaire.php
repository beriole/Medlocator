<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Commentaire extends Model
{
    protected $table = 'commentaire';
    public $timestamps = false;

    protected $fillable = [
        'patient_id', 'etablissement_id', 'service_id', 'specialiste_id',
        'note', 'objet', 'message', 'visible',
    ];

    protected $casts = [
        'visible' => 'boolean',
        'created_at' => 'datetime',
    ];

    public function patient(): BelongsTo { return $this->belongsTo(Patient::class, 'patient_id'); }
    public function etablissement(): BelongsTo { return $this->belongsTo(Etablissement::class, 'etablissement_id'); }
    public function service(): BelongsTo { return $this->belongsTo(Service::class, 'service_id'); }
    public function specialiste(): BelongsTo { return $this->belongsTo(Specialiste::class, 'specialiste_id'); }
}
