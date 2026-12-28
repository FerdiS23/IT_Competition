<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Laporan;
use App\Models\PermintaanJemput;
use App\Models\Posko;
use App\Models\Rw;
use App\Services\PeringatanService;
use App\Support\Format;
use App\Support\Siaga;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Collection;
use Illuminate\Support\Str;

// Endpoint yang bisa dibuka tanpa login (untuk halaman publik)
class PublikController extends Controller
{
    public function __construct(protected PeringatanService $peringatan) {}

    // Data ringkasan dan peringatan di Beranda
    public function ringkasan(): JsonResponse
    {
        $statusRw = $this->peringatan->statusRw();
        $statusUtama = Siaga::tertinggi($statusRw);

        $genangan = Laporan::genanganTerverifikasi()->with('area')->get();

        $poskoBuka = Posko::where('status', '!=', 'tutup')->get(['kapasitas', 'terisi']);

        return response()->json([
            'statusUtama' => $statusUtama,
            'diperbarui' => Siaga::jam(now()).' WITA',
            'genanganAktif' => $genangan->count(),
            'rwTerdampak' => count($statusRw),
            'poskoBuka' => $poskoBuka->count(),
            'sisaKapasitas' => $poskoBuka->sum(fn ($p) => max(0, $p->kapasitas - $p->terisi)),
            'dievakuasi' => (int) PermintaanJemput::where('status', 'berhasil_dievakuasi')->sum('jumlah_orang'),
            'permintaanJemputAktif' => PermintaanJemput::aktif()->count(),
            'peringatan' => $this->isiPeringatan($genangan, $statusRw, $statusUtama),
        ]);
    }

    // Judul dan pesan spanduk peringatan. null jika semua RW Normal.
    protected function isiPeringatan(Collection $genangan, array $statusRw, string $statusUtama): ?array
    {
        if ($statusUtama === 'normal') {
            return null;
        }

        // Contoh: "Kotipa XIV dan Kotipa XVI tergenang"
        $area = $genangan->pluck('area.nama')->filter()->unique()->sort()
            ->map(fn ($n) => Str::after($n, 'Jl. '))->values()->join(', ', ' dan ');

        $idRw = array_keys(array_filter($statusRw, fn ($s) => $s === $statusUtama));
        $namaRw = Rw::whereIn('id', $idRw)->orderBy('nama')->pluck('nama')->join(', ', ' dan ');

        $pesan = match ($statusUtama) {
            'awas' => "Warga {$namaRw} diminta segera mengungsi ke posko terdekat.",
            'siaga' => "Warga {$namaRw} diminta bersiap mengungsi. Dahulukan lansia, anak-anak, ibu hamil, dan penyandang disabilitas.",
            default => "Air mulai masuk. Warga {$namaRw} diminta menyiapkan tas siaga dan memantau informasi dari RT/RW.",
        };

        return [
            'status' => $statusUtama,
            'judul' => ($area ?: $namaRw).' tergenang',
            'pesan' => $pesan,
        ];
    }

    public function zonaRw(): JsonResponse
    {
        $statusRw = $this->peringatan->statusRw();

        return response()->json(
            Rw::orderBy('nama')->get()->map(fn ($rw) => ['rw' => $rw->nama, 'status' => $statusRw[$rw->id] ?? 'normal'])
        );
    }

    // Daftar RW beserta RT-nya, untuk pilihan di formulir
    public function wilayah(): JsonResponse
    {
        return response()->json(
            Rw::with('rts')->orderBy('nama')->get()->map(fn ($rw) => [
                'id' => $rw->id,
                'nama' => $rw->nama,
                'rt' => $rw->rts->map(fn ($rt) => ['id' => $rt->id, 'nama' => $rt->nama])->values(),
            ])
        );
    }

    public function posko(): JsonResponse
    {
        return response()->json(
            Posko::with(['rw', 'kebutuhan'])->orderBy('kode')->get()->map(fn ($k) => Format::posko($k))
        );
    }

    // Laporan terverifikasi untuk peta publik (tanpa nama dan nomor HP pelapor)
    public function laporan(): JsonResponse
    {
        return response()->json(
            Laporan::aktif()
                ->where('status', 'terverifikasi')
                ->with(['rt.rw', 'area'])
                ->latest()
                ->get()
                ->map(fn ($l) => Format::laporan($l))
        );
    }
}
