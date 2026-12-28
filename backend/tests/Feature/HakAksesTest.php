<?php

namespace Tests\Feature;

use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

// Siapa boleh melihat dan mengubah apa
class HakAksesTest extends TestCase
{
    use DataUji, RefreshDatabase;

    public function test_halaman_petugas_menolak_pengunjung_tanpa_login(): void
    {
        $this->getJson('/api/rt/laporan')->assertUnauthorized();
        $this->getJson('/api/evakuasi/tugas')->assertUnauthorized();
        $this->getJson('/api/kelurahan/dashboard')->assertUnauthorized();
    }

    public function test_data_pelapor_tidak_tampil_di_peta_publik(): void
    {
        $this->buatLaporan(['status' => 'terverifikasi', 'nama_pelapor' => 'Budi', 'no_hp' => '081234567890', 'deskripsi' => 'Rumah saya nomor 5']);

        $this->getJson('/api/laporan')->assertOk()->assertJsonCount(1)
            ->assertJsonMissingPath('0.noHp')
            ->assertJsonMissingPath('0.namaPelapor')
            ->assertJsonMissingPath('0.deskripsi');
    }

    public function test_ketua_rt_hanya_melihat_dan_memverifikasi_wilayahnya(): void
    {
        $laporan = $this->buatLaporan();
        Sanctum::actingAs($this->petugas('ketua_rt', $this->rtLain()));

        $this->getJson('/api/rt/laporan')->assertOk()->assertJsonCount(0);
        $this->patchJson("/api/laporan/{$laporan->id}/verifikasi", ['status' => 'terverifikasi'])->assertForbidden();

        $this->assertSame('menunggu', $laporan->fresh()->status);
    }

    public function test_hanya_admin_yang_bisa_mengelola_zona_dan_akun(): void
    {
        Sanctum::actingAs($this->petugas('ketua_rw'));

        $this->patchJson("/api/kelurahan/area-genang/{$this->duluan->id}", ['zona' => 3])->assertForbidden();
        $this->getJson('/api/kelurahan/users')->assertForbidden();
    }

    public function test_login_salah_ditolak_dan_login_benar_mendapat_token(): void
    {
        $admin = $this->petugas('admin_kelurahan');

        $this->postJson('/api/login', ['email' => $admin->email, 'password' => 'keliru'])->assertUnprocessable();

        $token = $this->postJson('/api/login', ['email' => $admin->email, 'password' => 'password'])->assertOk()->json('token');
        $this->withToken($token)->getJson('/api/me')->assertOk()->assertJson(['role' => 'admin_kelurahan']);
    }

    public function test_banyaknya_konfirmasi_tidak_menghalangi_jemput_dan_login(): void
    {
        $laporan = $this->buatLaporan(['status' => 'terverifikasi']);
        $admin = $this->petugas('admin_kelurahan');

        foreach (range(1, 10) as $no) {
            $this->postJson("/api/laporan/{$laporan->id}/konfirmasi", ['perangkat' => "hp-{$no}"])->assertOk();
        }
        $this->postJson("/api/laporan/{$laporan->id}/konfirmasi")->assertTooManyRequests();

        $this->postJson('/api/login', ['email' => $admin->email, 'password' => 'password'])->assertOk();
        $this->postJson('/api/jemput', [
            'nama_pelapor' => 'Siti', 'no_hp' => '081234567890', 'alamat_patokan' => 'Rumah hijau',
            'jumlah_orang' => 1, 'ketinggian_air' => 'lutut',
        ])->assertCreated();
    }
}
