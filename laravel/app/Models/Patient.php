<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Patient extends Model
{
    protected $table = 'patients';
    public $timestamps = false;
    public $incrementing = false;

    protected $fillable = [
        'id', 'date_naissance', 'groupe_sanguin', 'allergie',
        'antecedents', 'adresse', 'quartier',
    ];

    protected $casts = ['date_naissance' => 'date'];

    public function user(): BelongsTo { return $this->belongsTo(User::class, 'id'); }
    public function rendezvous(): HasMany { return $this->hasMany(Rendezvous::class, 'patient_id'); }
    public function demandes(): HasMany { return $this->hasMany(Demande::class, 'patient_id'); }
    public function commentaires(): HasMany { return $this->hasMany(Commentaire::class, 'patient_id'); }
}
