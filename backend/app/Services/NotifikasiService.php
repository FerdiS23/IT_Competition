<?php

namespace App\Services;

use App\Models\Notifikasi;
use App\Models\User;
use Illuminate\Support\Collection;

// Mengirim notifikasi ke panel petugas
class NotifikasiService
{
    /**
     * @param  Collection<int, User>  $penerima
     */
    public function kirim(Collection $penerima, string $judul, string $pesan, string $tipe = 'info', ?string $tautan = null): void
    {
        foreach ($penerima as $user) {
            Notifikasi::create([
                'user_id' => $user->id,
                'judul' => $judul,
                'pesan' => $pesan,
                'tipe' => $tipe,
                'tautan' => $tautan,
            ]);
        }
    }
}
