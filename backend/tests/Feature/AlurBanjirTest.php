<?php

namespace Tests\Feature;

use App\Models\Notifikasi;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

// Alur utama: warga melapor, RT memverifikasi, status naik, warga dijemput menurut prioritas
class AlurBanjirTest extends TestCase
{
    use DataUji, RefreshDatabase;

    public function test_laporan_genangan_wajib_menyertakan_foto(): void
    {
        $isi = ['jenis' => 'genangan', 'rt_id' => $this->rt->id, 'area_id' => $this->duluan->id, 'ketinggian' => 'lutut'];

        $this->postJson('/api/laporan', $isi)->assertUnprocessable()->assertJsonValidationErrors('foto');

        $this->post('/api/laporan', $isi + ['foto' => UploadedFile::fake()->create('banjir.jpg', 100, 'image/jpeg')])
            ->assertCreated();
    }

    public function test_laporan_yang_belum_diverifikasi_tidak_mengubah_status(): void
    {
        $this->buatLaporan(['ketinggian' => 'pinggang']);

        $this->getJson('/api/ringkasan')->assertOk()->assertJson(['statusUtama' => 'normal', 'peringatan' => null]);
    }

    public function test_verifikasi_menaikkan_status_dan_mengirim_peringatan(): void
    {
        $laporan = $this->buatLaporan(['ketinggian' => 'pinggang']);
        $this->petugas('tim_evakuasi');
        Sanctum::actingAs($this->petugas('ketua_rt'));

        $this->patchJson("/api/laporan/{$laporan->id}/verifikasi", ['status' => 'terverifikasi'])->assertOk();

        $this->getJson('/api/ringkasan')->assertJson(['statusUtama' => 'awas']);
        $this->assertTrue(Notifikasi::where('judul', 'RW 06 berstatus Awas')->exists());
    }

    public function test_tim_evakuasi_tidak_boleh_memverifikasi_laporan(): void
    {
        $laporan = $this->buatLaporan();
        Sanctum::actingAs($this->petugas('tim_evakuasi'));

        $this->patchJson("/api/laporan/{$laporan->id}/verifikasi", ['status' => 'terverifikasi'])->assertForbidden();
    }

    public function test_konfirmasi_hanya_untuk_laporan_yang_masih_aktif(): void
    {
        $aktif = $this->buatLaporan(['status' => 'terverifikasi']);
        $lama = $this->buatLaporan(['status' => 'terverifikasi', 'kedaluwarsa_at' => now()->subHour()]);

        $this->postJson("/api/laporan/{$aktif->id}/konfirmasi")->assertOk()->assertJson(['jumlahKonfirmasi' => 1]);
        $this->postJson("/api/laporan/{$lama->id}/konfirmasi")->assertStatus(409);
    }

    public function test_satu_perangkat_hanya_bisa_mengonfirmasi_sekali(): void
    {
        $laporan = $this->buatLaporan(['status' => 'terverifikasi']);
        $alamat = "/api/laporan/{$laporan->id}/konfirmasi";

        $this->postJson($alamat, ['perangkat' => 'hp-a'])->assertOk();
        $this->postJson($alamat, ['perangkat' => 'hp-a'])->assertStatus(409);
        $this->postJson($alamat, ['perangkat' => 'hp-b'])->assertOk()->assertJson(['jumlahKonfirmasi' => 2]);
    }

    public function test_pelapor_bisa_melihat_perkembangan_laporannya(): void
    {
        $kiriman = $this->post('/api/laporan', [
            'jenis' => 'genangan', 'rt_id' => $this->rt->id, 'ketinggian' => 'lutut',
            'foto' => UploadedFile::fake()->create('banjir.jpg', 100, 'image/jpeg'),
        ])->assertCreated()->json();
        $alamat = "/api/laporan/{$kiriman['id']}/lacak";

        $this->getJson("{$alamat}?kunci={$kiriman['kunci']}")->assertOk()->assertJson(['status' => 'menunggu']);
        $this->getJson("{$alamat}?kunci=salah")->assertNotFound();

        Sanctum::actingAs($this->petugas('ketua_rt'));
        $this->patchJson("/api/laporan/{$kiriman['id']}/verifikasi", ['status' => 'ditolak', 'alasan' => 'Foto tidak jelas'])->assertOk();

        $this->getJson("{$alamat}?kunci={$kiriman['kunci']}")->assertJson(['status' => 'ditolak', 'alasanTolak' => 'Foto tidak jelas']);
    }

    public function test_warga_di_area_yang_kena_duluan_dijemput_lebih_dulu(): void
    {
        $isi = ['no_hp' => '0812', 'alamat_patokan' => 'Rumah hijau', 'jumlah_orang' => 2, 'ketinggian_air' => 'lutut'];
        $this->postJson('/api/jemput', $isi + ['nama_pelapor' => 'Menyusul', 'area_id' => $this->menyusul->id])->assertCreated();
        $this->postJson('/api/jemput', $isi + ['nama_pelapor' => 'Duluan', 'area_id' => $this->duluan->id])->assertCreated();

        Sanctum::actingAs($this->petugas('tim_evakuasi'));

        $this->getJson('/api/evakuasi/tugas')->assertOk()
            ->assertJsonPath('aktif.0.namaPelapor', 'Duluan')
            ->assertJsonPath('aktif.0.skor', 8)
            ->assertJsonPath('aktif.1.skor', 5);
    }
}
