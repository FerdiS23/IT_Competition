<?php

namespace App\Support;

use App\Models\Rt;
use App\Models\User;

// Menentukan RT mana saja yang boleh diakses seorang petugas
class Akses
{
    /**
     * @return array<int>|null null berarti boleh semua RT (admin kelurahan)
     */
    public static function rtIds(User $user): ?array
    {
        return match ($user->role) {
            'admin_kelurahan' => null,
            'ketua_rt' => $user->rt_id ? [(int) $user->rt_id] : [],
            'ketua_rw' => Rt::where('rw_id', $user->rw_id)->pluck('id')->map(fn ($id) => (int) $id)->all(),
            default => [],
        };
    }

    public static function bolehRt(User $user, ?int $rtId): bool
    {
        $ids = self::rtIds($user);

        if ($ids === null) {
            return true;
        }

        return $rtId !== null && in_array($rtId, $ids, true);
    }
}
