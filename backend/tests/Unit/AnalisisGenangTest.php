<?php

namespace Tests\Unit;

use App\Support\AnalisisGenang;
use PHPUnit\Framework\TestCase;

// Analisis pola: area mana yang paling sering kena air duluan
class AnalisisGenangTest extends TestCase
{
    private const HARI = 86400;

    /** @param array<int, array<int, int>> $kejadian  tiap kejadian: [area_id => menit sejak laporan pertama] */
    private function laporan(array $kejadian): array
    {
        $hasil = [];
        foreach ($kejadian as $i => $daftar) {
            foreach ($daftar as $area => $menit) {
                $hasil[] = ['area_id' => $area, 'waktu' => 1_700_000_000 + $i * 30 * self::HARI + $menit * 60];
            }
        }

        return $hasil;
    }

    public function test_usulan_belum_diberikan_jika_kejadian_kurang_dari_tiga(): void
    {
        $hasil = AnalisisGenang::hitung($this->laporan([[1 => 0], [1 => 0]]));

        $this->assertSame(2, $hasil['totalKejadian']);
        $this->assertNull($hasil['area'][1]['usulan']);
    }

    public function test_zona_ditentukan_dari_urutan_waktu_laporan(): void
    {
        $hasil = AnalisisGenang::hitung($this->laporan([
            [1 => 0, 2 => 120, 3 => 300],
            [1 => 0, 2 => 150],
            [1 => 0, 2 => 180],
        ]));

        $this->assertSame(1, $hasil['area'][1]['usulan'], 'selalu terlapor pertama');
        $this->assertSame(2, $hasil['area'][2]['usulan'], 'selalu muncul, tetapi belakangan');
        $this->assertSame(3, $hasil['area'][3]['usulan'], 'jarang muncul');
    }

    public function test_jumlah_laporan_tidak_membuat_area_dianggap_kena_duluan(): void
    {
        $laporan = $this->laporan([[1 => 0, 2 => 180], [1 => 0, 2 => 180], [1 => 0, 2 => 180]]);

        // Area 2 lebih aktif melapor, tetapi tetap terlapor belakangan
        for ($i = 1; $i <= 10; $i++) {
            $laporan[] = ['area_id' => 2, 'waktu' => 1_700_000_000 + (180 + $i) * 60];
        }

        $hasil = AnalisisGenang::hitung($laporan);

        $this->assertSame(13, $hasil['area'][2]['laporan']);
        $this->assertSame(2, $hasil['area'][2]['usulan']);
        $this->assertSame(1, $hasil['area'][1]['usulan']);
    }
}
