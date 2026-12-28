<?php

namespace Tests\Feature;

use App\Models\Laporan;
use App\Models\Rt;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

// Data awal (php artisan db:seed) bisa langsung dipakai semua halaman warga
class DataAwalTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed();
    }

    public function test_semua_endpoint_publik_terisi(): void
    {
        $this->getJson('/api/ringkasan')->assertOk()->assertJson(['statusUtama' => 'siaga', 'genanganAktif' => 3]);

        foreach (['zona-rw', 'wilayah', 'area-genang', 'posko', 'laporan'] as $alamat) {
            $this->assertNotEmpty($this->getJson("/api/{$alamat}")->assertOk()->json(), $alamat);
        }
    }

    public function test_rw_yang_senomor_di_dua_kelurahan_tidak_tertukar(): void
    {
        $area = collect($this->getJson('/api/area-genang')->json())->firstWhere('nama', 'Perumahan Buka Mata');
        $this->assertSame('RW 04 Paccerakkang', $area['rw']);

        Laporan::create([
            'jenis' => 'genangan', 'rt_id' => Rt::where('rw_id', $area['rwId'])->value('id'), 'area_id' => $area['id'],
            'ketinggian' => 'lutut', 'status' => 'terverifikasi',
        ]);

        $status = collect($this->getJson('/api/zona-rw')->json())->pluck('status', 'rw');
        $this->assertSame('siaga', $status['RW 04 Paccerakkang']);
        $this->assertSame('normal', $status['RW 04']);
    }

    public function test_kode_lacak_demo_bisa_dibuka(): void
    {
        $this->getJson('/api/jemput/JMP-DEMO1')->assertOk();
    }
}
