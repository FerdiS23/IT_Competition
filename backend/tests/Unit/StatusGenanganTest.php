<?php

namespace Tests\Unit;

use App\Support\Siaga;
use PHPUnit\Framework\TestCase;

// Aturan status banjir dari satu laporan terverifikasi
class StatusGenanganTest extends TestCase
{
    public function test_waspada_hanya_saat_zona_1_tergenang_semata_kaki(): void
    {
        $this->assertSame('waspada', Siaga::statusGenangan('mata_kaki', 1));
    }

    public function test_siaga_saat_air_selutut_atau_zona_lain_mulai_tergenang(): void
    {
        $this->assertSame('siaga', Siaga::statusGenangan('lutut', 1));
        $this->assertSame('siaga', Siaga::statusGenangan('mata_kaki', 2));
        $this->assertSame('siaga', Siaga::statusGenangan('mata_kaki', 3));
    }

    public function test_awas_saat_air_sepinggang_atau_lebih_di_zona_mana_pun(): void
    {
        foreach (['pinggang', 'dada', 'atap'] as $ketinggian) {
            foreach ([1, 2, 3] as $zona) {
                $this->assertSame('awas', Siaga::statusGenangan($ketinggian, $zona), "{$ketinggian}, zona {$zona}");
            }
        }
    }

    public function test_area_yang_tidak_diketahui_dianggap_zona_2(): void
    {
        $this->assertSame('siaga', Siaga::statusGenangan('mata_kaki', null));
    }

    public function test_status_wilayah_mengikuti_yang_tertinggi(): void
    {
        $this->assertSame('awas', Siaga::tertinggi(['waspada', 'awas', 'siaga']));
        $this->assertSame('normal', Siaga::tertinggi([]));
    }
}
