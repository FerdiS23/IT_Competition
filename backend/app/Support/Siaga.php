<?php

namespace App\Support;

use Carbon\CarbonInterface;

// Konstanta dan fungsi bantu yang dipakai di seluruh backend
class Siaga
{
    public const ZONA_WAKTU = 'Asia/Makassar';

    public const STATUS_LEVEL = ['normal' => 1, 'waspada' => 2, 'siaga' => 3, 'awas' => 4];

    public const STATUS_LABEL = ['normal' => 'Normal', 'waspada' => 'Waspada', 'siaga' => 'Siaga', 'awas' => 'Awas'];

    public const ROLE_LABEL = [
        'ketua_rt' => 'Ketua RT',
        'ketua_rw' => 'Ketua RW',
        'tim_evakuasi' => 'Tim Evakuasi',
        'pengelola_posko' => 'Pengelola Posko',
        'admin_kelurahan' => 'Admin Kelurahan',
    ];

    public const STATUS_JEMPUT = [
        'diterima' => 'Diterima',
        'menuju_lokasi' => 'Tim menuju lokasi',
        'berhasil_dievakuasi' => 'Berhasil dievakuasi',
        'dibatalkan' => 'Dibatalkan',
    ];

    // Status laporan dalam bahasa pelapor
    public const STATUS_LAPORAN = [
        'menunggu' => 'Menunggu diperiksa RT',
        'terverifikasi' => 'Terverifikasi, tampil di peta',
        'ditolak' => 'Tidak diterima',
        'diteruskan' => 'Diteruskan ke kelurahan',
        'selesai' => 'Selesai ditangani',
    ];

    public const KETINGGIAN = [
        'mata_kaki' => 'Semata kaki',
        'lutut' => 'Selutut',
        'pinggang' => 'Sepinggang',
        'dada' => 'Sedada',
        'atap' => 'Hampir atap',
    ];

    public const KONDISI = [
        'lansia' => 'Lansia',
        'bayi_balita' => 'Bayi/balita',
        'ibu_hamil' => 'Ibu hamil',
        'disabilitas' => 'Penyandang disabilitas',
        'sakit' => 'Sakit',
    ];

    public const PENYEBAB = [
        'luapan_sungai' => 'Luapan sungai',
        'saluran_tersumbat' => 'Saluran tersumbat',
        'sampah' => 'Penumpukan sampah',
        'resapan_tertutup' => 'Daerah resapan tertutup',
        'lainnya' => 'Lainnya',
    ];

    public const STATUS_CEK = [
        'belum' => 'Belum dicek',
        'aman' => 'Aman',
        'sudah_mengungsi' => 'Sudah mengungsi',
        'butuh_jemput' => 'Butuh jemput',
    ];

    // Zona Genang: urutan area terendam menurut pengalaman warga dan RT/RW
    public const ZONA = [
        1 => 'Kena duluan',
        2 => 'Menyusul',
        3 => 'Terakhir atau jarang',
    ];

    // Tambahan skor prioritas jemput per zona
    public const SKOR_ZONA = [1 => 6, 2 => 3, 3 => 0];

    // Bobot lain dalam skor prioritas jemput
    public const SKOR_PER_KONDISI = 3; // tiap kategori rentan

    public const SKOR_AIR_DALAM = 5; // air sedada atau lebih

    public const MENIT_PER_SKOR = 15; // +1 tiap 15 menit menunggu

    // Area yang tidak diketahui dianggap Zona 2 supaya warganya tidak tertinggal
    public const ZONA_BAWAAN = 2;

    public static function level(?string $status): int
    {
        return self::STATUS_LEVEL[$status] ?? 0;
    }

    // Status yang ditimbulkan satu laporan genangan terverifikasi:
    //   Awas    air sepinggang atau lebih, di area mana pun
    //   Siaga   air selutut, atau area di luar Zona 1 mulai tergenang
    //   Waspada area Zona 1 mulai tergenang (semata kaki)
    public static function statusGenangan(?string $ketinggian, ?int $zona): string
    {
        $tinggi = (int) array_search($ketinggian, array_keys(self::KETINGGIAN), true);

        return match (true) {
            $tinggi >= 2 => 'awas',
            $tinggi === 1, ($zona ?? self::ZONA_BAWAAN) !== 1 => 'siaga',
            default => 'waspada',
        };
    }

    // Mengambil status paling tinggi dari sekumpulan status
    public static function tertinggi(iterable $daftarStatus): string
    {
        $hasil = 'normal';
        foreach ($daftarStatus as $status) {
            if (self::level($status) > self::level($hasil)) {
                $hasil = $status;
            }
        }

        return $hasil;
    }

    // Jam dalam WITA, contoh: 17.05
    public static function jam(?CarbonInterface $waktu): ?string
    {
        return $waktu?->copy()->timezone(self::ZONA_WAKTU)->format('H.i');
    }

    // Tanggal dan jam dalam WITA, contoh: 25/12/2026 17.05
    public static function waktu(?CarbonInterface $waktu): ?string
    {
        return $waktu?->copy()->timezone(self::ZONA_WAKTU)->format('d/m/Y H.i');
    }

    public static function iso(?CarbonInterface $waktu): ?string
    {
        return $waktu?->copy()->timezone(self::ZONA_WAKTU)->toIso8601String();
    }
}
