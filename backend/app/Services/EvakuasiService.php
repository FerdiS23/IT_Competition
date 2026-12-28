<?php

namespace App\Services;

use App\Models\AreaGenang;
use App\Models\PermintaanJemput;
use App\Models\Posko;
use App\Models\User;
use App\Models\WargaRentan;
use App\Support\Siaga;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;

// Penjemputan evakuasi: skor prioritas, status jemput, dan pengecekan warga rentan
class EvakuasiService
{
    public function __construct(protected NotifikasiService $notifikasi) {}

    // Skor dasar: +6/+3/0 menurut Zona Genang, +3 tiap kategori rentan,
    // +5 jika air sedada atau lebih, +1 tiap orang
    public function hitungSkorDasar(array $kondisi, int $jumlahOrang, string $ketinggian, ?int $zona = null): int
    {
        $skor = Siaga::SKOR_ZONA[$zona ?? Siaga::ZONA_BAWAAN] ?? 0;
        $skor += count($kondisi) * Siaga::SKOR_PER_KONDISI;
        $skor += in_array($ketinggian, ['dada', 'atap'], true) ? Siaga::SKOR_AIR_DALAM : 0;
        $skor += $jumlahOrang;

        return $skor;
    }

    // Skor total: skor dasar + 1 untuk setiap 15 menit menunggu (hanya untuk permintaan aktif)
    public function skorTotal(PermintaanJemput $p): int
    {
        if (! $p->masihAktif()) {
            return $p->skor_dasar;
        }

        $menit = (int) abs($p->created_at->diffInMinutes(now()));

        return $p->skor_dasar + intdiv($menit, Siaga::MENIT_PER_SKOR);
    }

    // Dipanggil ketika admin mengubah zona sebuah area
    public function hitungUlangSkorArea(AreaGenang $area): void
    {
        foreach ($area->permintaanJemput()->aktif()->get() as $p) {
            $p->update([
                'skor_dasar' => $this->hitungSkorDasar($p->kondisi ?? [], $p->jumlah_orang, $p->ketinggian_air, $area->zona),
            ]);
        }
    }

    public function buatKodeLacak(): string
    {
        do {
            $kode = 'JMP-'.strtoupper(Str::random(5));
        } while (PermintaanJemput::where('kode_lacak', $kode)->exists());

        return $kode;
    }

    public function buatPermintaanJemput(array $data, string $sumber = 'warga', ?User $oleh = null): PermintaanJemput
    {
        return DB::transaction(function () use ($data, $sumber, $oleh) {
            $kondisi = array_values($data['kondisi'] ?? []);
            $jumlah = (int) ($data['jumlah_orang'] ?? 1);
            $area = isset($data['area_id']) ? AreaGenang::find($data['area_id']) : null;

            $permintaan = PermintaanJemput::create([
                'kode_lacak' => $this->buatKodeLacak(),
                'sumber' => $sumber,
                'warga_rentan_id' => $data['warga_rentan_id'] ?? null,
                'rt_id' => $data['rt_id'] ?? null,
                'area_id' => $area?->id,
                'nama_pelapor' => $data['nama_pelapor'],
                'no_hp' => $data['no_hp'],
                'untuk_orang_lain' => (bool) ($data['untuk_orang_lain'] ?? false),
                'lat' => $data['lat'] ?? null,
                'lng' => $data['lng'] ?? null,
                'alamat_patokan' => $data['alamat_patokan'],
                'jumlah_orang' => $jumlah,
                'kondisi' => $kondisi,
                'ketinggian_air' => $data['ketinggian_air'],
                'foto' => $data['foto'] ?? null,
                'status' => 'diterima',
                'skor_dasar' => $this->hitungSkorDasar($kondisi, $jumlah, $data['ketinggian_air'], $area?->zona),
                'terverifikasi' => $sumber === 'cek_rentan',
            ]);

            $permintaan->riwayat()->create([
                'status' => 'diterima',
                'catatan' => $sumber === 'cek_rentan' ? 'Dibuat dari pengecekan warga rentan oleh RT' : null,
                'user_id' => $oleh?->id,
            ]);

            // Dikirim serentak ke tim evakuasi, admin kelurahan, dan ketua RT/RW setempat
            $rt = $permintaan->rt;
            $penerima = User::whereIn('role', ['tim_evakuasi', 'admin_kelurahan'])
                ->when($rt, fn ($q) => $q->orWhere(fn ($q2) => $q2->pengurusRt($rt)))
                ->get();

            $this->notifikasi->kirim(
                $penerima,
                "Permintaan jemput baru {$permintaan->kode_lacak}",
                "{$jumlah} orang di {$permintaan->alamat_patokan}".($area ? " ({$area->nama}, Zona {$area->zona})" : '').'. Air '.strtolower(Siaga::KETINGGIAN[$permintaan->ketinggian_air] ?? '').'.',
                'jemput',
                '/evakuasi'
            );

            return $permintaan;
        });
    }

    public function ubahStatusJemput(PermintaanJemput $p, string $status, User $petugas, ?int $poskoId = null, ?string $catatan = null): PermintaanJemput
    {
        if (! $p->masihAktif()) {
            throw ValidationException::withMessages([
                'status' => 'Permintaan ini sudah selesai dan tidak bisa diubah lagi.',
            ]);
        }

        return DB::transaction(function () use ($p, $status, $petugas, $poskoId, $catatan) {
            $perubahan = ['status' => $status];

            if ($status === 'menuju_lokasi') {
                $perubahan['tim_id'] = $petugas->id;
            }

            if ($status === 'berhasil_dievakuasi') {
                $perubahan['selesai_at'] = now();
                $perubahan['tim_id'] = $p->tim_id ?? $petugas->id;

                // Warga yang dievakuasi otomatis menambah jumlah pengungsi di posko tujuan
                if ($poskoId) {
                    $posko = Posko::lockForUpdate()->findOrFail($poskoId);
                    $posko->terisi += $p->jumlah_orang;
                    $posko->perbaruiStatusOtomatis();
                    $posko->save();
                    $perubahan['posko_id'] = $posko->id;
                }

                if ($p->warga_rentan_id) {
                    WargaRentan::whereKey($p->warga_rentan_id)->update([
                        'status_cek' => 'sudah_mengungsi',
                        'dicek_at' => now(),
                    ]);
                }
            }

            if ($status === 'dibatalkan') {
                $perubahan['selesai_at'] = now();
            }

            $p->update($perubahan);

            $p->riwayat()->create([
                'status' => $status,
                'catatan' => $catatan,
                'user_id' => $petugas->id,
            ]);

            return $p->fresh(['posko', 'riwayat', 'tim', 'rt.rw', 'area']);
        });
    }

    /**
     * @return array{0: WargaRentan, 1: PermintaanJemput|null}
     */
    public function cekWargaRentan(WargaRentan $w, string $status, User $petugas, ?string $ketinggian = null): array
    {
        return DB::transaction(function () use ($w, $status, $petugas, $ketinggian) {
            $w->update([
                'status_cek' => $status,
                'dicek_at' => now(),
                'dicek_oleh' => $petugas->id,
            ]);

            $permintaan = null;

            // "Butuh jemput" otomatis menjadi permintaan evakuasi, tanpa input ulang
            if ($status === 'butuh_jemput') {
                $permintaan = PermintaanJemput::aktif()->where('warga_rentan_id', $w->id)->first();

                if (! $permintaan) {
                    $permintaan = $this->buatPermintaanJemput([
                        'warga_rentan_id' => $w->id,
                        'rt_id' => $w->rt_id,
                        'area_id' => $w->area_id,
                        'nama_pelapor' => $w->nama_kk,
                        'no_hp' => $w->no_hp ?: '-',
                        'untuk_orang_lain' => true,
                        'lat' => $w->lat,
                        'lng' => $w->lng,
                        'alamat_patokan' => $w->alamat,
                        'jumlah_orang' => $w->jumlah_orang,
                        'kondisi' => $w->kategori ?? [],
                        'ketinggian_air' => $ketinggian ?: 'pinggang',
                    ], 'cek_rentan', $petugas);
                }
            }

            return [$w->fresh(), $permintaan];
        });
    }
}
