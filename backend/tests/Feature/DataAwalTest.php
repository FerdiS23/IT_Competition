<?php

namespace Tests\Feature;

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

    public function test_kode_lacak_demo_bisa_dibuka(): void
    {
        $this->getJson('/api/jemput/JMP-DEMO1')->assertOk();
    }
}
