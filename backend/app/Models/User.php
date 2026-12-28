<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;
use Laravel\Sanctum\HasApiTokens;

class User extends Authenticatable
{
    use HasApiTokens, HasFactory, Notifiable;

    protected $fillable = [
        'name',
        'email',
        'password',
        'role',
        'no_hp',
        'rw_id',
        'rt_id',
    ];

    protected $hidden = [
        'password',
        'remember_token',
    ];

    protected function casts(): array
    {
        return [
            'email_verified_at' => 'datetime',
            'password' => 'hashed',
        ];
    }

    // Ketua RT setempat beserta ketua RW yang membawahinya
    public function scopePengurusRt(Builder $query, Rt $rt): Builder
    {
        return $query->where(fn (Builder $q) => $q
            ->where(fn (Builder $k) => $k->where('role', 'ketua_rt')->where('rt_id', $rt->id))
            ->orWhere(fn (Builder $k) => $k->where('role', 'ketua_rw')->where('rw_id', $rt->rw_id)));
    }

    // Semua ketua RT dan ketua RW di satu RW
    public function scopePengurusRw(Builder $query, int $rwId): Builder
    {
        return $query->whereIn('role', ['ketua_rt', 'ketua_rw'])->where('rw_id', $rwId);
    }

    public function rw(): BelongsTo
    {
        return $this->belongsTo(Rw::class);
    }

    public function rt(): BelongsTo
    {
        return $this->belongsTo(Rt::class);
    }

    public function notifikasi(): HasMany
    {
        return $this->hasMany(Notifikasi::class);
    }
}
