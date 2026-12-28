<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Rt extends Model
{
    protected $table = 'rts';

    protected $guarded = ['id'];

    public function rw(): BelongsTo
    {
        return $this->belongsTo(Rw::class);
    }

    public function wargaRentan(): HasMany
    {
        return $this->hasMany(WargaRentan::class);
    }

    public function laporan(): HasMany
    {
        return $this->hasMany(Laporan::class);
    }

    // Contoh: "RT 01 / RW 05"
    public function getLabelAttribute(): string
    {
        return $this->nama.' / '.($this->rw?->nama ?? '-');
    }
}
