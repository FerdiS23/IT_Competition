<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class RiwayatStatusJemput extends Model
{
    protected $table = 'riwayat_status_jemput';

    protected $guarded = ['id'];

    public function permintaanJemput(): BelongsTo
    {
        return $this->belongsTo(PermintaanJemput::class);
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }
}
