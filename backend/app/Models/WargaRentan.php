<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class WargaRentan extends Model
{
    protected $table = 'warga_rentan';

    protected $guarded = ['id'];

    protected function casts(): array
    {
        return [
            'kategori' => 'array',
            'lat' => 'float',
            'lng' => 'float',
            'dicek_at' => 'datetime',
        ];
    }

    public function rt(): BelongsTo
    {
        return $this->belongsTo(Rt::class);
    }

    public function area(): BelongsTo
    {
        return $this->belongsTo(AreaGenang::class, 'area_id');
    }

    public function pemeriksa(): BelongsTo
    {
        return $this->belongsTo(User::class, 'dicek_oleh');
    }

    public function permintaanJemput(): HasMany
    {
        return $this->hasMany(PermintaanJemput::class);
    }
}
