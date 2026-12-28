<?php

namespace App\Support;

use App\Models\AreaGenang;
use App\Models\KejadianBanjir;
use App\Models\Laporan;
use App\Models\Notifikasi;
use App\Models\PermintaanJemput;
use App\Models\Posko;
use App\Models\User;
use App\Models\WargaRentan;

// Mengubah model menjadi JSON. Nama kolom publik disamakan dengan tipe data di frontend (lib/data.ts).
class Format
{
    public static function fotoUrl(?string $path): ?string
    {
        return $path ? asset('storage/'.$path) : null;
    }

    public static function user(User $u): array
    {
        $u->loadMissing(['rw', 'rt']);

        return [
            'id' => $u->id,
            'nama' => $u->name,
            'email' => $u->email,
            'role' => $u->role,
            'roleLabel' => Siaga::ROLE_LABEL[$u->role] ?? $u->role,
            'noHp' => $u->no_hp,
            'rw' => $u->rw ? ['id' => $u->rw->id, 'nama' => $u->rw->nama] : null,
            'rt' => $u->rt ? ['id' => $u->rt->id, 'nama' => $u->rt->nama] : null,
        ];
    }

    public static function area(AreaGenang $a): array
    {
        $a->loadMissing('rw');

        return [
            'id' => $a->id,
            'nama' => $a->nama,
            'rwId' => $a->rw_id,
            'rw' => $a->rw?->nama,
            'zona' => $a->zona,
            'zonaLabel' => Siaga::ZONA[$a->zona] ?? null,
            'catatan' => $a->catatan,
        ];
    }

    public static function posko(Posko $k, bool $lengkap = false): array
    {
        $k->loadMissing(['rw', 'kebutuhan']);

        $data = [
            'id' => $k->kode,
            'dbId' => $k->id, // dipakai tim evakuasi saat memilih posko tujuan
            'nama' => $k->nama,
            'rw' => $k->rw?->nama,
            'jarak' => null, // dihitung di frontend dari lokasi pengguna
            'status' => $k->status,
            'terisi' => $k->terisi,
            'kapasitas' => $k->kapasitas,
            'kebutuhan' => $k->kebutuhan->where('status', 'dibutuhkan')->pluck('nama_barang')->values(),
            'alamat' => $k->alamat,
            'lat' => $k->lat,
            'lng' => $k->lng,
        ];

        if ($lengkap) {
            $k->loadMissing('pengelola');
            $data['rwId'] = $k->rw_id;
            $data['pengelolaId'] = $k->pengelola_id;
            $data['pengelola'] = $k->pengelola?->name;
            $data['daftarKebutuhan'] = $k->kebutuhan->map(fn ($b) => [
                'id' => $b->id,
                'namaBarang' => $b->nama_barang,
                'status' => $b->status,
            ])->values();
        }

        return $data;
    }

    public static function laporan(Laporan $l, bool $untukPetugas = false): array
    {
        $l->loadMissing(['rt.rw', 'area']);

        $data = [
            'id' => $l->id,
            'jenis' => $l->jenis,
            'penyebab' => $l->penyebab,
            'penyebabLabel' => $l->penyebab ? (Siaga::PENYEBAB[$l->penyebab] ?? $l->penyebab) : null,
            'ketinggian' => $l->ketinggian,
            'ketinggianLabel' => $l->ketinggian ? (Siaga::KETINGGIAN[$l->ketinggian] ?? $l->ketinggian) : null,
            'rt' => $l->rt?->nama,
            'rw' => $l->rt?->rw?->nama,
            'areaId' => $l->area_id,
            'area' => $l->area?->nama,
            'zona' => $l->area?->zona,
            'lat' => $l->lat,
            'lng' => $l->lng,
            'jumlahKonfirmasi' => $l->jumlah_konfirmasi,
            'status' => $l->status,
            'waktu' => Siaga::waktu($l->created_at),
            'jam' => Siaga::jam($l->created_at),
            'foto' => self::fotoUrl($l->foto),
        ];

        if ($untukPetugas) {
            $data['deskripsi'] = $l->deskripsi;
            $data['alasanTolak'] = $l->alasan_tolak;
            $data['namaPelapor'] = $l->nama_pelapor;
            $data['noHp'] = $l->no_hp;
        }

        return $data;
    }

    // Perkembangan laporan untuk pelapornya sendiri
    public static function laporanSaya(Laporan $l): array
    {
        $l->loadMissing(['rt.rw', 'area']);

        return [
            'id' => $l->id,
            'jenis' => $l->jenis,
            'lokasi' => $l->area?->nama ?? trim("{$l->rt?->nama} {$l->rt?->rw?->nama}"),
            'status' => $l->status,
            'statusLabel' => Siaga::STATUS_LAPORAN[$l->status] ?? $l->status,
            'alasanTolak' => $l->alasan_tolak,
            'waktu' => Siaga::waktu($l->created_at),
        ];
    }

    // Untuk halaman lacak publik: tanpa nomor HP
    public static function jemputPublik(PermintaanJemput $p): array
    {
        $p->loadMissing(['posko', 'riwayat']);

        return [
            'kode' => $p->kode_lacak,
            'status' => $p->status,
            'statusLabel' => Siaga::STATUS_JEMPUT[$p->status] ?? $p->status,
            'jumlahOrang' => $p->jumlah_orang,
            'alamatPatokan' => $p->alamat_patokan,
            'dibuat' => Siaga::waktu($p->created_at),
            'posko' => $p->posko ? ['nama' => $p->posko->nama, 'alamat' => $p->posko->alamat] : null,
            'riwayat' => $p->riwayat->map(fn ($r) => [
                'status' => $r->status,
                'label' => Siaga::STATUS_JEMPUT[$r->status] ?? $r->status,
                'catatan' => $r->catatan,
                'waktu' => Siaga::jam($r->created_at),
            ])->values(),
        ];
    }

    // Untuk tim evakuasi: lengkap dengan nomor HP dan skor prioritas
    public static function jemputTugas(PermintaanJemput $p, int $skor): array
    {
        $p->loadMissing(['rt.rw', 'tim', 'posko', 'area']);

        return [
            'id' => $p->id,
            'kode' => $p->kode_lacak,
            'sumber' => $p->sumber,
            'namaPelapor' => $p->nama_pelapor,
            'noHp' => $p->no_hp,
            'untukOrangLain' => $p->untuk_orang_lain,
            'alamatPatokan' => $p->alamat_patokan,
            'lat' => $p->lat,
            'lng' => $p->lng,
            'jumlahOrang' => $p->jumlah_orang,
            'kondisi' => $p->kondisi ?? [],
            'kondisiLabel' => collect($p->kondisi ?? [])->map(fn ($k) => Siaga::KONDISI[$k] ?? $k)->values(),
            'ketinggianAir' => $p->ketinggian_air,
            'ketinggianLabel' => Siaga::KETINGGIAN[$p->ketinggian_air] ?? $p->ketinggian_air,
            'status' => $p->status,
            'statusLabel' => Siaga::STATUS_JEMPUT[$p->status] ?? $p->status,
            'skor' => $skor,
            'menungguMenit' => (int) abs($p->created_at->diffInMinutes(now())),
            'terverifikasi' => $p->terverifikasi,
            'rt' => $p->rt?->nama,
            'rw' => $p->rt?->rw?->nama,
            'area' => $p->area?->nama,
            'zona' => $p->area?->zona,
            'tim' => $p->tim?->name,
            'posko' => $p->posko?->nama,
            'foto' => self::fotoUrl($p->foto),
            'dibuat' => Siaga::jam($p->created_at),
        ];
    }

    public static function wargaRentan(WargaRentan $w): array
    {
        $w->loadMissing(['rt.rw', 'pemeriksa', 'area']);

        return [
            'id' => $w->id,
            'namaKk' => $w->nama_kk,
            'alamat' => $w->alamat,
            'rtId' => $w->rt_id,
            'rt' => $w->rt?->nama,
            'rw' => $w->rt?->rw?->nama,
            'areaId' => $w->area_id,
            'area' => $w->area?->nama,
            'zona' => $w->area?->zona,
            'lat' => $w->lat,
            'lng' => $w->lng,
            'kategori' => $w->kategori ?? [],
            'kategoriLabel' => collect($w->kategori ?? [])->map(fn ($k) => Siaga::KONDISI[$k] ?? $k)->values(),
            'jumlahOrang' => $w->jumlah_orang,
            'noHp' => $w->no_hp,
            'statusCek' => $w->status_cek,
            'statusCekLabel' => Siaga::STATUS_CEK[$w->status_cek] ?? $w->status_cek,
            'dicekPada' => Siaga::jam($w->dicek_at),
            'dicekOleh' => $w->pemeriksa?->name,
            'catatan' => $w->catatan,
        ];
    }

    public static function kejadian(KejadianBanjir $k): array
    {
        $k->loadMissing('rw');

        return [
            'id' => $k->id,
            'rw' => $k->rw?->nama,
            'tanggal' => $k->tanggal?->format('Y-m-d'),
            'ketinggianMaks' => $k->ketinggian_maks,
            'rumahTerdampak' => $k->rumah_terdampak,
            'jumlahPengungsi' => $k->jumlah_pengungsi,
            'jumlahEvakuasi' => $k->jumlah_evakuasi,
            'penyebab' => $k->penyebab ?? [],
            'penyebabLabel' => collect($k->penyebab ?? [])->map(fn ($p) => Siaga::PENYEBAB[$p] ?? $p)->values(),
            'catatan' => $k->catatan,
        ];
    }

    public static function notifikasi(Notifikasi $n): array
    {
        return [
            'id' => $n->id,
            'judul' => $n->judul,
            'pesan' => $n->pesan,
            'tipe' => $n->tipe,
            'tautan' => $n->tautan,
            'dibaca' => $n->dibaca_at !== null,
            'waktu' => Siaga::jam($n->created_at),
        ];
    }
}
