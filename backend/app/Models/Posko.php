<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Posko extends Model
{
    protected $table = 'posko';

    protected $guarded = ['id'];

    protected function casts(): array
    {
        return [
            'lat' => 'float',
            'lng' => 'float',
            'kapasitas' => 'integer',
            'terisi' => 'integer',
        ];
    }

    public function rw(): BelongsTo
    {
        return $this->belongsTo(Rw::class);
    }

    public function pengelola(): BelongsTo
    {
        return $this->belongsTo(User::class, 'pengelola_id');
    }

    public function kebutuhan(): HasMany
    {
        return $this->hasMany(KebutuhanPosko::class);
    }

    public function sisaKapasitas(): int
    {
        return max(0, $this->kapasitas - $this->terisi);
    }

    // Status otomatis dari tingkat keterisian. Posko yang ditutup manual tidak diubah.
    public function perbaruiStatusOtomatis(): void
    {
        if ($this->status === 'tutup') {
            return;
        }

        $rasio = $this->kapasitas > 0 ? $this->terisi / $this->kapasitas : 1;

        $this->status = match (true) {
            $rasio >= 1 => 'penuh',
            $rasio >= 0.9 => 'hampir-penuh',
            default => 'buka',
        };
    }
}
