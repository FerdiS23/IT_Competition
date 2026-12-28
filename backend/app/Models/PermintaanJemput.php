<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class PermintaanJemput extends Model
{
    protected $table = 'permintaan_jemput';

    protected $guarded = ['id'];

    public const STATUS_AKTIF = ['diterima', 'menuju_lokasi'];

    protected function casts(): array
    {
        return [
            'kondisi' => 'array',
            'untuk_orang_lain' => 'boolean',
            'terverifikasi' => 'boolean',
            'lat' => 'float',
            'lng' => 'float',
            'jumlah_orang' => 'integer',
            'skor_dasar' => 'integer',
            'selesai_at' => 'datetime',
        ];
    }

    public function scopeAktif(Builder $query): Builder
    {
        return $query->whereIn('status', self::STATUS_AKTIF);
    }

    public function masihAktif(): bool
    {
        return in_array($this->status, self::STATUS_AKTIF, true);
    }

    public function rt(): BelongsTo
    {
        return $this->belongsTo(Rt::class);
    }

    public function area(): BelongsTo
    {
        return $this->belongsTo(AreaGenang::class, 'area_id');
    }

    public function wargaRentan(): BelongsTo
    {
        return $this->belongsTo(WargaRentan::class);
    }

    public function tim(): BelongsTo
    {
        return $this->belongsTo(User::class, 'tim_id');
    }

    public function posko(): BelongsTo
    {
        return $this->belongsTo(Posko::class);
    }

    public function riwayat(): HasMany
    {
        return $this->hasMany(RiwayatStatusJemput::class)->orderBy('created_at')->orderBy('id');
    }
}
