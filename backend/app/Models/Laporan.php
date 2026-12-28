<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Laporan extends Model
{
    protected $table = 'laporan';

    protected $guarded = ['id'];

    protected function casts(): array
    {
        return [
            'lat' => 'float',
            'lng' => 'float',
            'jumlah_konfirmasi' => 'integer',
            'kedaluwarsa_at' => 'datetime',
        ];
    }

    // Laporan yang belum kedaluwarsa
    public function scopeAktif(Builder $query): Builder
    {
        return $query->where(function (Builder $q) {
            $q->whereNull('kedaluwarsa_at')->orWhere('kedaluwarsa_at', '>', now());
        });
    }

    public function rt(): BelongsTo
    {
        return $this->belongsTo(Rt::class);
    }

    public function area(): BelongsTo
    {
        return $this->belongsTo(AreaGenang::class, 'area_id');
    }

    public function pemverifikasi(): BelongsTo
    {
        return $this->belongsTo(User::class, 'diverifikasi_oleh');
    }
}
