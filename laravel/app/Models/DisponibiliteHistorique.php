<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class DisponibiliteHistorique extends Model
{
    protected $table = 'disponibilite_historique';
    public $timestamps = false;

    protected $fillable = ['service_id', 'lits_disponibles', 'lits_occupes', 'lits_maintenance'];

    protected $casts = ['created_at' => 'datetime'];

    public function service(): BelongsTo { return $this->belongsTo(Service::class, 'service_id'); }
}
