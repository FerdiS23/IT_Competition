<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class KebutuhanPosko extends Model
{
    protected $table = 'kebutuhan_posko';

    protected $guarded = ['id'];

    public function posko(): BelongsTo
    {
        return $this->belongsTo(Posko::class);
    }
}
