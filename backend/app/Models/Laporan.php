<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Laporan extends Model
{
    protected $table = 'laporan';

    protected $guarded = ['id'];

    // Laporan genangan otomatis kedaluwarsa jika tidak dikonfirmasi lagi
    public const MASA_BERLAKU_JAM = 6;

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

    // Genangan yang sudah diverifikasi dan masih berlaku: dasar status wilayah dan peringatan
    public function scopeGenanganTerverifikasi(Builder $query): Builder
    {
        return $query->aktif()->where('jenis', 'genangan')->where('status', 'terverifikasi');
    }

    public function masihAktif(): bool
    {
        return $this->kedaluwarsa_at === null || $this->kedaluwarsa_at->isFuture();
    }

    // Kunci rahasia supaya hanya pelapor yang bisa melihat perkembangan laporannya, tanpa login
    public function kunciLacak(): string
    {
        return substr(hash_hmac('sha256', "laporan-{$this->id}", config('app.key')), 0, 24);
    }

    // RW lokasi genangan. Area lebih tepat daripada RT pelapor, jadi didahulukan.
    public function rwId(): ?int
    {
        return $this->area?->rw_id ?? $this->rt?->rw_id;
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
