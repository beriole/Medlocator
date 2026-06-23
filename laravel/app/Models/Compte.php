<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Compte extends Model
{
    protected $table = 'comptes';
    public $timestamps = false;

    protected $fillable = ['user_id', 'username', 'bio', 'is_boosted', 'boost_expire'];

    protected $casts = [
        'is_boosted' => 'boolean',
        'boost_expire' => 'datetime',
    ];

    public function user(): BelongsTo { return $this->belongsTo(User::class); }
}
