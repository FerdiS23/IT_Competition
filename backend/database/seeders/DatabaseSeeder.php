<?php

namespace Database\Seeders;

use App\Models\AreaGenang;
use App\Models\KejadianBanjir;
use App\Models\Laporan;
use App\Models\Notifikasi;
use App\Models\PermintaanJemput;
use App\Models\Posko;
use App\Models\Rt;
use App\Models\Rw;
use App\Models\User;
use App\Models\WargaRentan;
use App\Services\EvakuasiService;
use Illuminate\Database\Seeder;
use Illuminate\Support\Carbon;

// ============================================================
// DATA SIMULASI SiagaGenang
// Semua nama, angka, koordinat, dan kondisi di sini fiktif,
// hanya untuk demonstrasi. Jalankan ulang dengan:
//   php artisan migrate:fresh --seed
// ============================================================

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        $layananEvakuasi = app(EvakuasiService::class);
        $sekarang = Carbon::now();

        // Koordinat di bawah berada di dalam batas Kelurahan Katimbang (OpenStreetMap)
        // dan disamakan dengan frontend/lib/peta.ts, tetapi tetap POSISI SIMULASI.

        // ------------------------------------------------------------
        // 1. RW dan RT (6 RW, masing-masing 3 RT)
        // ------------------------------------------------------------
        $rw = [];
        $rt = [];
        foreach (['01', '02', '03', '04', '05', '06'] as $no) {
            $rw[$no] = Rw::create(['nama' => "RW {$no}"]);
            foreach (['01', '02', '03'] as $noRt) {
                $rt[$no][$noRt] = Rt::create(['rw_id' => $rw[$no]->id, 'nama' => "RT {$noRt}"]);
            }
        }

        // Perumahan Buka Mata berada di Kelurahan Paccerakkang. Nama kelurahan disertakan
        // supaya tidak tertukar dengan RW 04 Katimbang.
        $rw['04P'] = Rw::create(['nama' => 'RW 04 Paccerakkang']);
        foreach (['03', '04', '05'] as $noRt) {
            $rt['04P'][$noRt] = Rt::create(['rw_id' => $rw['04P']->id, 'nama' => "RT {$noRt}"]);
        }

        // ------------------------------------------------------------
        // 2. Akun demo (semua password: password)
        // ------------------------------------------------------------
        $buatUser = fn (string $nama, string $email, string $role, ?string $noRw = null, ?string $noRt = null, ?string $hp = null) => User::create([
            'name' => $nama,
            'email' => $email,
            'password' => 'password',
            'role' => $role,
            'no_hp' => $hp,
            'rw_id' => $noRw ? $rw[$noRw]->id : null,
            'rt_id' => ($noRw && $noRt) ? $rt[$noRw][$noRt]->id : null,
        ]);

        $admin = $buatUser('Admin Kelurahan Katimbang', 'admin@siagagenang.test', 'admin_kelurahan');
        $ketuaRt0601 = $buatUser('Ketua RT 01 / RW 06', 'rt01.rw06@siagagenang.test', 'ketua_rt', '06', '01', '081200000601');
        $ketuaRw01 = $buatUser('Petugas RW 01', 'rw01@siagagenang.test', 'ketua_rw', '01', null, '081200000100');
        $ketuaRw05 = $buatUser('Petugas RW 05', 'rw05@siagagenang.test', 'ketua_rw', '05', null, '081200000500');
        $buatUser('Petugas RW 04 Paccerakkang', 'rw04.paccerakkang@siagagenang.test', 'ketua_rw', '04P', null, '081200000400');
        $ketuaRw06 = $buatUser('Petugas RW 06', 'rw06@siagagenang.test', 'ketua_rw', '06', null, '081200000600');
        $tim = $buatUser('Relawan Karang Taruna Katimbang', 'tim@siagagenang.test', 'tim_evakuasi', null, null, '081200000900');
        $tim2 = $buatUser('Tim Relawan RW 06', 'tim2@siagagenang.test', 'tim_evakuasi', '06', null, '081200000901');
        $pengelolaK1 = $buatUser('Pengelola Posko Kantor Kelurahan', 'posko.kelurahan@siagagenang.test', 'pengelola_posko', '04');
        $pengelolaK2 = $buatUser('Pengelola Posko Masjid Nurul Ikhlas', 'posko.nurulikhlas@siagagenang.test', 'pengelola_posko', '06');

        // ------------------------------------------------------------
        // 2b. Zona Genang: urutan area terendam
        //     Kotipa XIV = Zona 1 menurut keterangan warga setempat.
        //     Kotipa XVI = Zona 1 SEMENTARA (BPBD mencatat genangan lebih dalam pada 24/02/2026).
        //     Area lain dan RW-nya masih perlu dipastikan ke Ketua RT/RW.
        // ------------------------------------------------------------
        $area = [];
        foreach ([
            ['XIV', 1, 'Kena air duluan menurut warga'],
            ['XVI', 1, 'Sementara, perlu dipastikan ke RT/RW'],
            ['XIII', 2, 'Sementara, perlu dipastikan ke RT/RW'],
            ['XV', 2, 'Sementara, perlu dipastikan ke RT/RW'],
            ['XII', 2, 'Sementara, perlu dipastikan ke RT/RW'],
        ] as [$no, $zona, $catatan]) {
            $area[$no] = AreaGenang::create(['rw_id' => $rw['06']->id, 'nama' => "Jl. Kotipa {$no}", 'zona' => $zona, 'catatan' => $catatan]);
        }

        // Berita 25/02/2026 mencatat 25 sampai 45 cm di RT 03 sampai 05. Urutan per lorong belum diketahui.
        AreaGenang::create(['rw_id' => $rw['04P']->id, 'nama' => 'Perumahan Buka Mata', 'zona' => 2, 'catatan' => 'Sementara, perlu dipastikan ke RT/RW']);

        // ------------------------------------------------------------
        // 3. Posko pengungsian
        // ------------------------------------------------------------
        // Lokasi null = belum ditandai. Admin menandainya di menu Kelola Posko.
        $posko = [];
        foreach ([
            ['K1', 'Kantor Kelurahan Katimbang', '04', 120, 62, $pengelolaK1, [null, null], [['Selimut', 'dibutuhkan'], ['Air bersih', 'dibutuhkan'], ['Beras', 'cukup']]],
            ['K2', 'Masjid Nurul Ikhlas', '06', 100, 92, $pengelolaK2, [-5.13242, 119.52541], [['Popok bayi', 'dibutuhkan'], ['Susu balita', 'dibutuhkan'], ['Air mineral', 'berlebih']]],
            ['K3', 'SDN Paccerakkang', null, 150, 48, null, [null, null], [['Makanan siap saji', 'dibutuhkan'], ['Tikar', 'cukup']]],
            ['K4', 'Masjid Ar Rahman', null, 80, 26, null, [-5.12873, 119.52343], [['Obat-obatan', 'dibutuhkan']]],
            ['K5', "Masjid Ar Ra'mun", '04P', 80, 18, null, [null, null], [['Tikar', 'dibutuhkan']]],
        ] as [$kode, $nama, $noRw, $kapasitas, $terisi, $pengelola, $d, $kebutuhan]) {
            $k = Posko::create([
                'kode' => $kode, 'nama' => $nama, 'rw_id' => $noRw ? $rw[$noRw]->id : null,
                'alamat' => match ($noRw) {
                    null => null,
                    '04P' => 'RT 05 RW 04, Kel. Paccerakkang',
                    default => "RW {$noRw}, Kel. Katimbang",
                },
                'lat' => $d[0], 'lng' => $d[1],
                'kapasitas' => $kapasitas, 'terisi' => $terisi, 'pengelola_id' => $pengelola?->id,
            ]);
            $k->perbaruiStatusOtomatis();
            $k->save();
            foreach ($kebutuhan as [$barang, $status]) {
                $k->kebutuhan()->create(['nama_barang' => $barang, 'status' => $status]);
            }
            $posko[$kode] = $k;
        }

        // ------------------------------------------------------------
        // 4. Laporan genangan dan saluran
        //    Kedaluwarsa dikosongkan agar data demo tetap tampil selama penjurian
        // ------------------------------------------------------------
        // Aktif sekarang: Kotipa XIV dan XVI (dekat sungai) sudah tergenang selutut, lorong lain belum.
        // Hasilnya RW 06 berstatus Siaga
        foreach ([
            ['XIV', 'lutut', 95, [-5.13395, 119.52765], 5],
            ['XIV', 'mata_kaki', 80, [-5.13350, 119.52786], 3],
            ['XVI', 'lutut', 70, [-5.13380, 119.52806], 4],
        ] as [$no, $tinggi, $menit, $d, $konfirmasi]) {
            $waktu = $sekarang->copy()->subMinutes($menit);
            Laporan::create([
                'jenis' => 'genangan', 'rt_id' => $rt['06']['01']->id, 'area_id' => $area[$no]->id,
                'ketinggian' => $tinggi, 'penyebab' => 'luapan_sungai', 'lat' => $d[0], 'lng' => $d[1],
                'deskripsi' => 'Data simulasi', 'nama_pelapor' => 'Warga (simulasi)',
                'status' => 'terverifikasi', 'jumlah_konfirmasi' => $konfirmasi,
                'diverifikasi_oleh' => $ketuaRw06->id, 'kedaluwarsa_at' => null,
                'created_at' => $waktu, 'updated_at' => $waktu,
            ]);
        }

        // Menunggu verifikasi: jika disetujui, lorong Zona 2 lainnya mendapat peringatan
        Laporan::create([
            'jenis' => 'genangan', 'rt_id' => $rt['06']['01']->id, 'area_id' => $area['XIII']->id,
            'ketinggian' => 'mata_kaki', 'penyebab' => 'luapan_sungai', 'lat' => -5.13262, 'lng' => 119.52794,
            'deskripsi' => 'Air mulai masuk ke jalan (simulasi)', 'nama_pelapor' => 'Warga (simulasi)', 'status' => 'menunggu',
            'created_at' => $sekarang->copy()->subMinutes(12),
        ]);

        // RIWAYAT SIMULASI 4 banjir sebelumnya, untuk menunjukkan analisis Zona Genang.
        // [hari yang lalu, [area => [menit sejak laporan pertama, jumlah laporan]]]
        foreach ([
            [650, ['XIV' => [0, 2], 'XVI' => [35, 1], 'XIII' => [190, 5], 'XV' => [170, 2]]],
            [410, ['XIV' => [0, 1], 'XVI' => [50, 2], 'XV' => [140, 2], 'XIII' => [160, 6], 'XII' => [260, 1]]],
            [350, ['XVI' => [0, 1], 'XIV' => [20, 3], 'XIII' => [45, 5], 'XV' => [150, 1], 'XII' => [240, 2]]],
            [305, ['XIV' => [0, 2], 'XVI' => [90, 1], 'XIII' => [130, 4], 'XV' => [150, 2]]],
        ] as [$hari, $daftar]) {
            foreach ($daftar as $no => [$menit, $jumlah]) {
                for ($n = 0; $n < $jumlah; $n++) {
                    $waktu = $sekarang->copy()->subDays($hari)->addMinutes($menit + $n * 12);
                    Laporan::create([
                        'jenis' => 'genangan', 'rt_id' => $rt['06']['01']->id, 'area_id' => $area[$no]->id,
                        'ketinggian' => 'lutut', 'penyebab' => 'luapan_sungai',
                        'deskripsi' => 'Riwayat simulasi', 'nama_pelapor' => 'Warga (simulasi)',
                        'status' => 'selesai', 'diverifikasi_oleh' => $ketuaRw06->id,
                        'kedaluwarsa_at' => $waktu->copy()->addHours(6), 'created_at' => $waktu, 'updated_at' => $waktu,
                    ]);
                }
            }
        }

        Laporan::create([
            'jenis' => 'saluran', 'rt_id' => $rt['02']['01']->id, 'penyebab' => 'sampah',
            'lat' => -5.1318, 'lng' => 119.5215,
            'deskripsi' => 'Got depan masjid tertutup sampah plastik (simulasi)', 'nama_pelapor' => 'Warga (simulasi)',
            'status' => 'menunggu',
        ]);
        Laporan::create([
            'jenis' => 'saluran', 'rt_id' => $rt['06']['01']->id, 'penyebab' => 'saluran_tersumbat',
            'lat' => -5.13330, 'lng' => 119.52718,
            'deskripsi' => 'Saluran tersumbat lumpur dan ranting (simulasi)', 'nama_pelapor' => 'Warga (simulasi)',
            'status' => 'menunggu',
        ]);

        // ------------------------------------------------------------
        // 5. Warga rentan
        // ------------------------------------------------------------
        $wr = [];
        foreach ([
            ['06', '01', 'XIV', 'Keluarga Bapak Rahman', 'No. 3', ['lansia'], 3, 'belum'],
            ['06', '01', 'XIV', 'Keluarga Ibu Hasnah', 'No. 7', ['bayi_balita', 'ibu_hamil'], 4, 'belum'],
            ['06', '01', 'XIII', 'Keluarga Bapak Sulaiman', 'No. 12', ['disabilitas'], 2, 'sudah_mengungsi'],
            ['06', '01', 'XV', 'Keluarga Ibu Ramlah', 'No. 21', ['lansia', 'sakit'], 2, 'belum'],
            ['06', '01', 'XII', 'Keluarga Bapak Amir', 'No. 5', ['bayi_balita'], 5, 'aman'],
            ['06', '02', 'XVI', 'Keluarga Ibu Nurhayati', 'No. 9', ['lansia', 'disabilitas'], 3, 'butuh_jemput'],
            ['05', '03', null, 'Keluarga Bapak Hamzah', 'Jl. Simulasi No. 14', ['ibu_hamil'], 3, 'sudah_mengungsi'],
            ['04', '02', null, 'Keluarga Ibu Salmah', 'Jl. Simulasi No. 2', ['lansia'], 2, 'belum'],
        ] as $i => [$noRw, $noRt, $noArea, $nama, $alamat, $kategori, $jumlah, $status]) {
            $d = [[-5.13410, 119.52757], [-5.13360, 119.52781], [-5.13280, 119.52785], [-5.13290, 119.52814], [-5.13350, 119.52751], [-5.13400, 119.52797], [-5.1471, 119.5191], [-5.1431, 119.5186]][$i];
            $alamat = $noArea ? "{$area[$noArea]->nama} {$alamat}" : $alamat;
            $wr[$i] = WargaRentan::create([
                'rt_id' => $rt[$noRw][$noRt]->id, 'area_id' => $noArea ? $area[$noArea]->id : null, 'nama_kk' => $nama, 'alamat' => $alamat,
                'lat' => $d[0], 'lng' => $d[1], 'kategori' => $kategori, 'jumlah_orang' => $jumlah,
                'no_hp' => '0813000000'.str_pad((string) $i, 2, '0', STR_PAD_LEFT),
                'status_cek' => $status,
                'dicek_at' => $status === 'belum' ? null : $sekarang->copy()->subMinutes(30),
                'dicek_oleh' => $status === 'belum' ? null : ($noRw === '06' ? $ketuaRw06->id : $ketuaRw05->id),
                'catatan' => 'Data simulasi',
            ]);
        }

        // ------------------------------------------------------------
        // 6. Permintaan jemput evakuasi
        // ------------------------------------------------------------
        $buatJemput = function (array $data, array $riwayat) use ($layananEvakuasi) {
            $kondisi = $data['kondisi'] ?? [];
            $zona = isset($data['area_id']) ? AreaGenang::find($data['area_id'])?->zona : null;
            $data['skor_dasar'] = $layananEvakuasi->hitungSkorDasar($kondisi, $data['jumlah_orang'], $data['ketinggian_air'], $zona);
            $p = PermintaanJemput::create($data);
            foreach ($riwayat as [$status, $waktu, $userId, $catatan]) {
                $p->riwayat()->create(['status' => $status, 'user_id' => $userId, 'catatan' => $catatan,
                    'created_at' => $waktu, 'updated_at' => $waktu]);
            }

            return $p;
        };

        // 3 permintaan aktif. Kode tetap supaya mudah diuji di halaman lacak.
        $t = $sekarang->copy()->subMinutes(20);
        $buatJemput([
            'kode_lacak' => 'JMP-DEMO1', 'sumber' => 'warga', 'rt_id' => $rt['06']['01']->id, 'area_id' => $area['XIV']->id,
            'nama_pelapor' => 'Nurul', 'no_hp' => '081311110001', 'untuk_orang_lain' => false,
            'lat' => -5.13385, 'lng' => 119.52770,
            'alamat_patokan' => 'Jl. Kotipa XIV, rumah cat hijau dekat masjid',
            'jumlah_orang' => 4, 'kondisi' => ['lansia', 'bayi_balita'], 'ketinggian_air' => 'pinggang',
            'status' => 'diterima', 'terverifikasi' => false, 'created_at' => $t, 'updated_at' => $t,
        ], [['diterima', $t, null, null]]);

        $t = $sekarang->copy()->subMinutes(35);
        $buatJemput([
            'kode_lacak' => 'JMP-DEMO2', 'sumber' => 'cek_rentan', 'warga_rentan_id' => $wr[5]->id, 'rt_id' => $wr[5]->rt_id, 'area_id' => $wr[5]->area_id,
            'nama_pelapor' => $wr[5]->nama_kk, 'no_hp' => $wr[5]->no_hp, 'untuk_orang_lain' => true,
            'lat' => $wr[5]->lat, 'lng' => $wr[5]->lng, 'alamat_patokan' => $wr[5]->alamat,
            'jumlah_orang' => 3, 'kondisi' => ['lansia', 'disabilitas'], 'ketinggian_air' => 'pinggang',
            'status' => 'menuju_lokasi', 'terverifikasi' => true, 'tim_id' => $tim2->id, 'created_at' => $t, 'updated_at' => $t,
        ], [
            ['diterima', $t, $ketuaRw06->id, 'Dibuat dari pengecekan warga rentan oleh RT'],
            ['menuju_lokasi', $t->copy()->addMinutes(8), $tim2->id, 'Tim berangkat dengan perahu karet'],
        ]);

        $t = $sekarang->copy()->subMinutes(10);
        $buatJemput([
            'kode_lacak' => 'JMP-DEMO3', 'sumber' => 'warga', 'rt_id' => $rt['06']['01']->id, 'area_id' => $area['XIII']->id,
            'nama_pelapor' => 'Andi (tetangga)', 'no_hp' => '081311110003', 'untuk_orang_lain' => true,
            'lat' => -5.13275, 'lng' => 119.52788,
            'alamat_patokan' => 'Jl. Kotipa XIII dekat warung biru',
            'jumlah_orang' => 2, 'kondisi' => ['ibu_hamil'], 'ketinggian_air' => 'lutut',
            'status' => 'diterima', 'terverifikasi' => false, 'created_at' => $t, 'updated_at' => $t,
        ], [['diterima', $t, null, null]]);

        // 8 permintaan yang sudah berhasil dievakuasi (total 38 jiwa)
        $selesai = [[6, 'K1'], [5, 'K2'], [4, 'K3'], [7, 'K1'], [3, 'K2'], [5, 'K3'], [4, 'K4'], [4, 'K1']];
        foreach ($selesai as $i => [$jumlah, $kodePosko]) {
            $mulai = $sekarang->copy()->subMinutes(300 - $i * 30);
            $buatJemput([
                'kode_lacak' => 'JMP-S'.str_pad((string) ($i + 1), 4, '0', STR_PAD_LEFT),
                'sumber' => 'warga', 'rt_id' => $rt[$i % 2 === 0 ? '05' : '06'][['01', '02', '03'][$i % 3]]->id,
                'nama_pelapor' => 'Warga '.($i + 1).' (simulasi)', 'no_hp' => '0813222200'.str_pad((string) $i, 2, '0', STR_PAD_LEFT),
                'alamat_patokan' => 'Alamat simulasi '.($i + 1), 'jumlah_orang' => $jumlah,
                'kondisi' => $i % 2 === 0 ? ['lansia'] : [], 'ketinggian_air' => $i % 3 === 0 ? 'dada' : 'pinggang',
                'status' => 'berhasil_dievakuasi', 'terverifikasi' => true, 'tim_id' => $tim->id,
                'posko_id' => $posko[$kodePosko]->id, 'selesai_at' => $mulai->copy()->addMinutes(45),
                'created_at' => $mulai, 'updated_at' => $mulai->copy()->addMinutes(45),
            ], [
                ['diterima', $mulai, null, null],
                ['menuju_lokasi', $mulai->copy()->addMinutes(10), $tim->id, null],
                ['berhasil_dievakuasi', $mulai->copy()->addMinutes(45), $tim->id, "Dibawa ke {$posko[$kodePosko]->nama}"],
            ]);
        }

        // ------------------------------------------------------------
        // 7. Riwayat kejadian banjir per RW (untuk rekap kelurahan)
        // ------------------------------------------------------------
        foreach ([
            ['06', '2024-12-20', 1.20, 35, 56, 14, ['luapan_sungai']],
            ['05', '2026-01-10', 1.00, 28, 40, 9, ['luapan_sungai', 'saluran_tersumbat']],
            ['06', '2026-01-10', 1.50, 60, 120, 22, ['luapan_sungai']],
            ['04', '2026-01-10', 0.60, 12, 0, 0, ['saluran_tersumbat', 'sampah']],
            ['05', '2026-02-25', 1.30, 45, 133, 18, ['luapan_sungai', 'resapan_tertutup']],
            ['06', '2026-02-25', 1.50, 70, 232, 31, ['luapan_sungai', 'sampah']],
            ['02', '2026-02-25', 0.50, 15, 0, 0, ['saluran_tersumbat']],
        ] as [$noRw, $tanggal, $tinggi, $rumah, $pengungsi, $evakuasi, $penyebab]) {
            KejadianBanjir::create([
                'rw_id' => $rw[$noRw]->id, 'tanggal' => $tanggal, 'ketinggian_maks' => $tinggi,
                'rumah_terdampak' => $rumah, 'jumlah_pengungsi' => $pengungsi, 'jumlah_evakuasi' => $evakuasi,
                'penyebab' => $penyebab, 'catatan' => 'Data simulasi',
            ]);
        }

        // ------------------------------------------------------------
        // 8. Contoh notifikasi
        // ------------------------------------------------------------
        foreach ([$tim, $tim2, $admin] as $u) {
            Notifikasi::create(['user_id' => $u->id, 'judul' => 'Permintaan jemput baru JMP-DEMO3',
                'pesan' => '2 orang di Jl. Kotipa XIII dekat warung biru (Zona 2). Air selutut.', 'tipe' => 'jemput', 'tautan' => '/evakuasi']);
            Notifikasi::create(['user_id' => $u->id, 'judul' => 'Permintaan jemput baru JMP-DEMO1',
                'pesan' => '4 orang di Jl. Kotipa XIV, rumah cat hijau dekat masjid (Zona 1). Air sepinggang.', 'tipe' => 'jemput', 'tautan' => '/evakuasi']);
        }
        foreach ([$ketuaRw06, $ketuaRt0601, $admin, $tim] as $u) {
            Notifikasi::create(['user_id' => $u->id, 'judul' => 'RW 06 berstatus Siaga',
                'pesan' => 'Warga RW 06 diminta bersiap mengungsi. Cek dan dahulukan warga rentan. Dahulukan area yang kena air duluan: Jl. Kotipa XIV, Jl. Kotipa XVI, Jl. Kotipa XIII, Jl. Kotipa XV dan Jl. Kotipa XII.', 'tipe' => 'peringatan', 'tautan' => '/laporan']);
        }
    }
}
