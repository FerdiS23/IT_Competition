<?php

namespace Tests\Feature;

use App\Models\AreaGenang;
use App\Models\Laporan;
use App\Models\Rt;
use App\Models\Rw;
use App\Models\User;
use Illuminate\Support\Facades\Storage;

// Wilayah, petugas, dan laporan yang dipakai bersama oleh tes fitur
trait DataUji
{
    protected Rt $rt;

    protected AreaGenang $duluan;

    protected AreaGenang $menyusul;

    protected function setUp(): void
    {
        parent::setUp();
        Storage::fake('public');

        $rw = Rw::create(['nama' => 'RW 06']);
        $this->rt = Rt::create(['rw_id' => $rw->id, 'nama' => 'RT 01']);
        $this->duluan = AreaGenang::create(['rw_id' => $rw->id, 'nama' => 'Jl. Kotipa XIV', 'zona' => 1]);
        $this->menyusul = AreaGenang::create(['rw_id' => $rw->id, 'nama' => 'Jl. Kotipa XIII', 'zona' => 2]);
    }

    protected function petugas(string $role, ?Rt $rt = null): User
    {
        $rt ??= $this->rt;

        return User::create([
            'name' => $role,
            'email' => "{$role}.{$rt->id}@uji.test",
            'password' => 'password',
            'role' => $role,
            'rw_id' => $rt->rw_id,
            'rt_id' => $rt->id,
        ]);
    }

    protected function rtLain(): Rt
    {
        $rw = Rw::create(['nama' => 'RW 01']);

        return Rt::create(['rw_id' => $rw->id, 'nama' => 'RT 01']);
    }

    protected function buatLaporan(array $data = []): Laporan
    {
        return Laporan::create($data + [
            'jenis' => 'genangan',
            'rt_id' => $this->rt->id,
            'area_id' => $this->duluan->id,
            'ketinggian' => 'lutut',
            'status' => 'menunggu',
            'kedaluwarsa_at' => now()->addHours(Laporan::MASA_BERLAKU_JAM),
        ]);
    }
}
