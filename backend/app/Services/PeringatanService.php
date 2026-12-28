<?php

namespace App\Services;

use App\Models\AreaGenang;
use App\Models\Laporan;
use App\Models\Rw;
use App\Models\User;
use App\Support\Siaga;

// Peringatan dini: status banjir tiap RW dan pesan untuk wilayah yang akan menyusul
class PeringatanService
{
    public function __construct(protected NotifikasiService $notifikasi) {}

    /**
     * Status tiap RW, dihitung dari laporan genangan yang sudah diverifikasi dan masih aktif.
     * RW tanpa laporan aktif berstatus Normal.
     *
     * @return array<int, string> rw_id => status
     */
    public function statusRw(): array
    {
        $hasil = [];

        $laporan = Laporan::genanganTerverifikasi()
            ->with(['rt', 'area'])->get();

        foreach ($laporan as $l) {
            $rwId = $l->rwId();

            if ($rwId) {
                $hasil[$rwId] = Siaga::tertinggi([$hasil[$rwId] ?? 'normal', Siaga::statusGenangan($l->ketinggian, $l->area?->zona)]);
            }
        }

        return $hasil;
    }

    // Dipanggil setelah laporan diverifikasi. Notifikasi hanya dikirim ketika status RW NAIK.
    public function peringatkanStatusNaik(Laporan $laporan, array $statusSebelum): void
    {
        $rwId = $laporan->rwId();

        if ($rwId === null) {
            return;
        }

        $status = $this->statusRw()[$rwId] ?? 'normal';

        if (Siaga::level($status) <= Siaga::level($statusSebelum[$rwId] ?? 'normal')) {
            return;
        }

        $penerima = User::whereIn('role', ['tim_evakuasi', 'admin_kelurahan'])
            ->orWhere(fn ($q) => $q->pengurusRw($rwId))
            ->get();

        $namaRw = Rw::whereKey($rwId)->value('nama');

        $pesan = match ($status) {
            'awas' => "Segera arahkan warga {$namaRw} mengungsi ke posko terdekat.",
            'siaga' => "Warga {$namaRw} diminta bersiap mengungsi. Cek dan dahulukan warga rentan.",
            default => "Air mulai masuk. Ingatkan warga {$namaRw} menyiapkan tas siaga.",
        };

        $this->notifikasi->kirim(
            $penerima,
            "{$namaRw} berstatus ".Siaga::STATUS_LABEL[$status],
            $pesan.$this->pesanArea($rwId, $status),
            'peringatan',
            '/laporan'
        );
    }

    // Area yang harus dicek lebih dulu: Zona 1 sejak Waspada, Zona 2 sejak Siaga, semua saat Awas
    protected function pesanArea(int $rwId, string $status): string
    {
        $zonaMaks = Siaga::level($status) - 1;

        $area = AreaGenang::where('rw_id', $rwId)
            ->where('zona', '<=', $zonaMaks)
            ->orderBy('zona')->orderBy('id')
            ->pluck('nama');

        return $area->isEmpty() ? '' : ' Dahulukan area yang kena air duluan: '.$area->join(', ', ' dan ').'.';
    }

    // Dipanggil saat laporan genangan diverifikasi: ingatkan area lain di RW yang sama
    // yang biasanya terendam bersamaan atau sesudahnya dan belum dilaporkan tergenang.
    public function peringatkanAreaBerikutnya(Laporan $laporan): void
    {
        $area = $laporan->area;

        if (! $area) {
            return;
        }

        $sudahTergenang = Laporan::genanganTerverifikasi()
            ->whereNotNull('area_id')->pluck('area_id');

        $berikutnya = AreaGenang::where('rw_id', $area->rw_id)
            ->where('zona', '>=', $area->zona)
            ->whereNotIn('id', $sudahTergenang->push($area->id))
            ->orderBy('zona')->orderBy('id')
            ->pluck('nama');

        if ($berikutnya->isEmpty()) {
            return;
        }

        $penerima = User::where('role', 'admin_kelurahan')
            ->orWhere(fn ($q) => $q->pengurusRw($area->rw_id))
            ->get();

        $this->notifikasi->kirim(
            $penerima,
            "{$area->nama} sudah tergenang",
            'Ingatkan warga di '.$berikutnya->join(', ', ' dan ').' untuk bersiap sekarang.',
            'peringatan',
            '/warga-rentan'
        );
    }
}
