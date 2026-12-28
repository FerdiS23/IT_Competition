<?php

namespace App\Services;

use App\Models\AreaGenang;
use App\Models\Laporan;
use App\Models\Notifikasi;
use App\Models\PermintaanJemput;
use App\Models\Posko;
use App\Models\Rt;
use App\Models\Rw;
use App\Models\User;
use App\Models\WargaRentan;
use App\Support\Siaga;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;

// Logika inti SiagaGenang: peringatan dini, skor prioritas, dan evakuasi
class SiagaService
{
    // ---------------------------------------------------------------
    // Status wilayah dan peringatan
    // ---------------------------------------------------------------

    /**
     * Status tiap RW, dihitung dari laporan genangan yang sudah diverifikasi dan masih aktif.
     * RW tanpa laporan aktif berstatus Normal.
     *
     * @return array<int, string> rw_id => status
     */
    public function statusRw(): array
    {
        $hasil = [];

        $laporan = Laporan::aktif()->where('jenis', 'genangan')->where('status', 'terverifikasi')
            ->with(['rt', 'area'])->get();

        foreach ($laporan as $l) {
            $rwId = $l->area?->rw_id ?? $l->rt?->rw_id;

            if ($rwId) {
                $hasil[$rwId] = Siaga::tertinggi([$hasil[$rwId] ?? 'normal', Siaga::statusGenangan($l->ketinggian, $l->area?->zona)]);
            }
        }

        return $hasil;
    }

    // Dipanggil setelah laporan diverifikasi. Notifikasi hanya dikirim ketika status RW NAIK.
    public function peringatkanStatusNaik(Laporan $laporan, array $statusSebelum): void
    {
        $rwId = $laporan->area?->rw_id ?? $laporan->rt?->rw_id;
        $status = $this->statusRw()[$rwId] ?? 'normal';

        if (Siaga::level($status) <= Siaga::level($statusSebelum[$rwId] ?? 'normal')) {
            return;
        }

        $penerima = User::whereIn('role', ['tim_evakuasi', 'admin_kelurahan'])
            ->orWhere(fn ($q) => $q->whereIn('role', ['ketua_rt', 'ketua_rw'])->where('rw_id', $rwId))
            ->get();

        $namaRw = Rw::whereKey($rwId)->value('nama');

        $pesan = match ($status) {
            'awas' => "Segera arahkan warga {$namaRw} mengungsi ke posko terdekat.",
            'siaga' => "Warga {$namaRw} diminta bersiap mengungsi. Cek dan dahulukan warga rentan.",
            default => "Air mulai masuk. Ingatkan warga {$namaRw} menyiapkan tas siaga.",
        };

        $this->kirimNotifikasi(
            $penerima,
            "{$namaRw} berstatus ".Siaga::STATUS_LABEL[$status],
            $pesan.$this->pesanArea(collect([$rwId]), $status),
            'peringatan',
            '/laporan'
        );
    }

    // Area yang harus dicek lebih dulu: Zona 1 sejak Waspada, Zona 2 sejak Siaga, semua saat Awas
    protected function pesanArea(Collection $rwIds, string $status): string
    {
        $zonaMaks = Siaga::level($status) - 1;

        $area = AreaGenang::whereIn('rw_id', $rwIds)
            ->where('zona', '<=', $zonaMaks)
            ->orderBy('zona')->orderBy('id')
            ->pluck('nama');

        return $area->isEmpty() ? '' : ' Dahulukan area yang kena air duluan: '.$area->join(', ', ' dan ').'.';
    }

    // Dipanggil saat laporan genangan diverifikasi: ingatkan area lain di RW yang sama
    // yang biasanya terendam bersamaan atau sesudahnya dan belum dilaporkan tergenang.
    public function peringatkanAreaBerikutnya(Laporan $laporan): void
    {
        $area = $laporan->area;

        if (! $area) {
            return;
        }

        $sudahTergenang = Laporan::aktif()->where('jenis', 'genangan')->where('status', 'terverifikasi')
            ->whereNotNull('area_id')->pluck('area_id');

        $berikutnya = AreaGenang::where('rw_id', $area->rw_id)
            ->where('zona', '>=', $area->zona)
            ->whereNotIn('id', $sudahTergenang->push($area->id))
            ->orderBy('zona')->orderBy('id')
            ->pluck('nama');

        if ($berikutnya->isEmpty()) {
            return;
        }

        $penerima = User::where('role', 'admin_kelurahan')
            ->orWhere(fn ($q) => $q->whereIn('role', ['ketua_rt', 'ketua_rw'])->where('rw_id', $area->rw_id))
            ->get();

        $this->kirimNotifikasi(
            $penerima,
            "{$area->nama} sudah tergenang",
            'Ingatkan warga di '.$berikutnya->join(', ', ' dan ').' untuk bersiap sekarang.',
            'peringatan',
            '/warga-rentan'
        );
    }

    // ---------------------------------------------------------------
    // Permintaan jemput evakuasi
    // ---------------------------------------------------------------

    // Skor dasar: +6/+3/0 menurut Zona Genang, +3 tiap kategori rentan,
    // +5 jika air sedada atau lebih, +1 tiap orang
    public function hitungSkorDasar(array $kondisi, int $jumlahOrang, string $ketinggian, ?int $zona = null): int
    {
        $skor = Siaga::SKOR_ZONA[$zona ?? Siaga::ZONA_BAWAAN] ?? 0;
        $skor += count($kondisi) * 3;
        $skor += in_array($ketinggian, ['dada', 'atap'], true) ? 5 : 0;
        $skor += $jumlahOrang;

        return $skor;
    }

    // Skor total: skor dasar + 1 untuk setiap 15 menit menunggu (hanya untuk permintaan aktif)
    public function skorTotal(PermintaanJemput $p): int
    {
        if (! in_array($p->status, PermintaanJemput::STATUS_AKTIF, true)) {
            return $p->skor_dasar;
        }

        $menit = (int) abs($p->created_at->diffInMinutes(now()));

        return $p->skor_dasar + intdiv($menit, 15);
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
            $penerima = User::whereIn('role', ['tim_evakuasi', 'admin_kelurahan'])->get();

            if ($permintaan->rt_id) {
                $rt = Rt::find($permintaan->rt_id);
                $penerima = $penerima->merge(
                    User::where(function ($q) use ($rt) {
                        $q->where(fn ($q2) => $q2->where('role', 'ketua_rt')->where('rt_id', $rt->id))
                            ->orWhere(fn ($q2) => $q2->where('role', 'ketua_rw')->where('rw_id', $rt->rw_id));
                    })->get()
                );
            }

            $this->kirimNotifikasi(
                $penerima->unique('id'),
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
        if (! in_array($p->status, PermintaanJemput::STATUS_AKTIF, true)) {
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

    // ---------------------------------------------------------------
    // Warga rentan
    // ---------------------------------------------------------------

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

    // ---------------------------------------------------------------
    // Notifikasi
    // ---------------------------------------------------------------

    public function kirimNotifikasi(Collection $penerima, string $judul, string $pesan, string $tipe = 'info', ?string $tautan = null): void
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
