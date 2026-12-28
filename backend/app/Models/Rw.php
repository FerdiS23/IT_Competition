<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Rw extends Model
{
    protected $table = 'rws';

    protected $guarded = ['id'];

    public function rts(): HasMany
    {
        return $this->hasMany(Rt::class)->orderBy('nama');
    }

    public function posko(): HasMany
    {
        return $this->hasMany(Posko::class);
    }

    public function kejadianBanjir(): HasMany
    {
        return $this->hasMany(KejadianBanjir::class);
    }
}
