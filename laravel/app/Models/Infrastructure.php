<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Infrastructure extends Model
{
    protected $table = 'infrastructure';
    public $timestamps = false;

    protected $fillable = ['service_id', 'nom', 'description', 'quantite', 'etat'];

    public function service(): BelongsTo { return $this->belongsTo(Service::class, 'service_id'); }
}
