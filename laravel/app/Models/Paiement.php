<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Paiement extends Model
{
    protected $table = 'paiement';
    public $timestamps = false;

    protected $fillable = [
        'user_id', 'objet_type', 'objet_id', 'montant', 'devise',
        'moyen_paiement', 'statut', 'reference',
    ];

    protected $casts = [
        'montant' => 'decimal:2',
        'created_at' => 'datetime',
    ];

    public const OBJETS = ['rendezvous', 'boost_annonce', 'boost_compte'];

    public function user(): BelongsTo { return $this->belongsTo(User::class); }
}
