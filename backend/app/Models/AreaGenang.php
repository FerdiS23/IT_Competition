<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class AreaGenang extends Model
{
    protected $table = 'area_genang';

    protected $guarded = ['id'];

    protected function casts(): array
    {
        return ['zona' => 'integer'];
    }

    public function rw(): BelongsTo
    {
        return $this->belongsTo(Rw::class);
    }

    public function permintaanJemput(): HasMany
    {
        return $this->hasMany(PermintaanJemput::class, 'area_id');
    }
}
