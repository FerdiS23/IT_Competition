<?php

namespace Tests\Feature;

use App\Models\Notifikasi;
use App\Models\PermintaanJemput;
use App\Models\Posko;
use App\Models\WargaRentan;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

// Penjemputan warga sampai tiba di posko
class EvakuasiTest extends TestCase
{
    use DataUji, RefreshDatabase;

    private function mintaJemput(array $data = []): PermintaanJemput
    {
        $kode = $this->postJson('/api/jemput', $data + [
            'nama_pelapor' => 'Siti',
            'no_hp' => '081234567890',
            'alamat_patokan' => 'Rumah cat hijau',
            'jumlah_orang' => 3,
            'ketinggian_air' => 'pinggang',
            'rt_id' => $this->rt->id,
        ])->assertCreated()->json('kode');

        return PermintaanJemput::where('kode_lacak', $kode)->firstOrFail();
    }

    public function test_permintaan_baru_diberitahukan_ke_tim_dan_pengurus_setempat(): void
    {
        $penerima = [$this->petugas('tim_evakuasi'), $this->petugas('ketua_rt')];
        $rtLain = $this->petugas('ketua_rt', $this->rtLain());

        $this->mintaJemput();

        foreach ($penerima as $user) {
            $this->assertSame(1, Notifikasi::where('user_id', $user->id)->count());
        }
        $this->assertSame(0, Notifikasi::where('user_id', $rtLain->id)->count());
    }

    public function test_skor_naik_untuk_warga_rentan_dan_air_dalam(): void
    {
        $biasa = $this->mintaJemput();
        $darurat = $this->mintaJemput(['kondisi' => ['lansia', 'ibu_hamil'], 'ketinggian_air' => 'dada']);

        // 2 kondisi rentan x 3, ditambah 5 karena air sedada
        $this->assertSame($biasa->skor_dasar + 11, $darurat->skor_dasar);
    }

    public function test_evakuasi_selesai_menambah_isi_posko(): void
    {
        $posko = Posko::create(['kode' => 'K1', 'nama' => 'Masjid Ar Rahman', 'kapasitas' => 10, 'terisi' => 6, 'status' => 'buka']);
        $permintaan = $this->mintaJemput();
        Sanctum::actingAs($this->petugas('tim_evakuasi'));

        $this->patchJson("/api/jemput/{$permintaan->id}/status", ['status' => 'menuju_lokasi'])->assertOk();
        $this->patchJson("/api/jemput/{$permintaan->id}/status", ['status' => 'berhasil_dievakuasi', 'posko_id' => $posko->id])->assertOk();

        $this->assertSame(9, $posko->fresh()->terisi);
        $this->assertSame('hampir-penuh', $posko->fresh()->status);

        // Permintaan yang sudah selesai tidak bisa diubah, supaya isi posko tidak terhitung dua kali
        $this->patchJson("/api/jemput/{$permintaan->id}/status", ['status' => 'berhasil_dievakuasi', 'posko_id' => $posko->id])->assertUnprocessable();
        $this->assertSame(9, $posko->fresh()->terisi);
    }

    public function test_warga_melacak_status_tanpa_membuka_nomor_hp(): void
    {
        $permintaan = $this->mintaJemput();

        $this->getJson("/api/jemput/{$permintaan->kode_lacak}")->assertOk()
            ->assertJson(['status' => 'diterima'])
            ->assertJsonMissingPath('noHp');
        $this->getJson('/api/jemput/JMP-TIDAKADA')->assertNotFound();
    }

    public function test_warga_rentan_yang_butuh_jemput_dibuatkan_satu_permintaan(): void
    {
        $warga = WargaRentan::create([
            'rt_id' => $this->rt->id, 'area_id' => $this->duluan->id, 'nama_kk' => 'Pak Hasan',
            'alamat' => 'Kotipa XIV', 'kategori' => ['lansia'], 'jumlah_orang' => 2,
        ]);
        Sanctum::actingAs($this->petugas('ketua_rt'));

        $this->patchJson("/api/warga-rentan/{$warga->id}/cek", ['status' => 'butuh_jemput'])->assertOk();
        $this->patchJson("/api/warga-rentan/{$warga->id}/cek", ['status' => 'butuh_jemput'])->assertOk();

        $this->assertSame(1, PermintaanJemput::where('warga_rentan_id', $warga->id)->count());
    }
}
