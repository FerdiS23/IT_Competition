<?php

namespace App\Support;

// Menganalisis laporan genangan TERVERIFIKASI untuk mengetahui area yang paling sering kena air duluan.
// Yang dihitung adalah WAKTU laporan pertama di tiap kejadian banjir, bukan jumlah laporan,
// karena area yang padat atau aktif melapor belum tentu terendam lebih dulu.
class AnalisisGenang
{
    public const JEDA_KEJADIAN_JAM = 24;   // jeda antarlaporan yang memisahkan dua kejadian banjir

    public const SELISIH_PERTAMA_MENIT = 60; // terlapor paling lambat 60 menit setelah laporan pertama = "kena duluan"

    public const MINIMAL_KEJADIAN = 3;     // di bawah ini usulan belum diberikan

    /**
     * @param  array<int, array{area_id: int, waktu: int}>  $laporan  waktu dalam detik (timestamp)
     * @return array{totalKejadian: int, area: array<int, array{laporan: int, muncul: int, duluan: int, usulan: int|null}>}
     */
    public static function hitung(array $laporan): array
    {
        usort($laporan, fn ($a, $b) => $a['waktu'] <=> $b['waktu']);

        // 1. Kelompokkan laporan menjadi kejadian banjir
        $kejadian = [];
        $terakhir = null;
        foreach ($laporan as $l) {
            if ($terakhir === null || self::JEDA_KEJADIAN_JAM * 3600 < $l['waktu'] - $terakhir) {
                $kejadian[] = [];
            }
            $kejadian[count($kejadian) - 1][] = $l;
            $terakhir = $l['waktu'];
        }

        // 2. Di tiap kejadian, cari area yang terlapor lebih dulu
        $hasil = [];
        foreach ($laporan as $l) {
            $hasil[$l['area_id']] ??= ['laporan' => 0, 'muncul' => 0, 'duluan' => 0, 'usulan' => null];
            $hasil[$l['area_id']]['laporan']++;
        }

        foreach ($kejadian as $isi) {
            $pertama = [];
            foreach ($isi as $l) {
                $pertama[$l['area_id']] ??= $l['waktu']; // sudah terurut, jadi ini waktu paling awal
            }
            $mulai = min($pertama);
            foreach ($pertama as $areaId => $waktu) {
                $hasil[$areaId]['muncul']++;
                if ($waktu - $mulai <= self::SELISIH_PERTAMA_MENIT * 60) {
                    $hasil[$areaId]['duluan']++;
                }
            }
        }

        // 3. Usulkan zona jika datanya sudah cukup
        $total = count($kejadian);
        if ($total >= self::MINIMAL_KEJADIAN) {
            foreach ($hasil as $areaId => $h) {
                $hasil[$areaId]['usulan'] = match (true) {
                    $h['duluan'] / $total >= 0.6 => 1,
                    $h['muncul'] / $total >= 0.5 => 2,
                    default => 3,
                };
            }
        }

        return ['totalKejadian' => $total, 'area' => $hasil];
    }
}
