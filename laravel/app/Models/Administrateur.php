<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Administrateur extends Model
{
    protected $table = 'administrateurs';
    public $timestamps = false;
    public $incrementing = false;

    protected $fillable = ['id', 'niveau_acces'];

    public function user(): BelongsTo { return $this->belongsTo(User::class, 'id'); }
}
