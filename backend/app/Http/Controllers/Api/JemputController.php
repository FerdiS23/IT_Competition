<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\PermintaanJemput;
use App\Services\EvakuasiService;
use App\Support\Format;
use App\Support\Siaga;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class JemputController extends Controller
{
    public function __construct(protected EvakuasiService $evakuasi) {}

    // Publik: kirim permintaan jemput, tanpa login
    public function store(Request $request): JsonResponse
    {
        $data = $request->validate([
            'nama_pelapor' => ['required', 'string', 'max:100'],
            'no_hp' => ['required', 'string', 'max:20'],
            'untuk_orang_lain' => ['nullable', 'boolean'],
            'lat' => ['nullable', 'numeric', 'between:-90,90'],
            'lng' => ['nullable', 'numeric', 'between:-180,180'],
            'alamat_patokan' => ['required', 'string', 'max:255'],
            'jumlah_orang' => ['required', 'integer', 'min:1', 'max:50'],
            'kondisi' => ['nullable', 'array'],
            'kondisi.*' => [Rule::in(array_keys(Siaga::KONDISI))],
            'ketinggian_air' => ['required', Rule::in(array_keys(Siaga::KETINGGIAN))],
            'rt_id' => ['nullable', 'integer', 'exists:rts,id'],
            'area_id' => ['nullable', 'integer', 'exists:area_genang,id'],
            'foto' => ['nullable', 'image', 'max:4096'],
        ]);

        if ($request->hasFile('foto')) {
            $data['foto'] = $request->file('foto')->store('jemput', 'public');
        }

        $permintaan = $this->evakuasi->buatPermintaanJemput($data);

        return response()->json([
            'kode' => $permintaan->kode_lacak,
            'status' => $permintaan->status,
            'pesan' => 'Permintaanmu sudah diterima tim. Sambil menunggu, kamu juga bisa menghubungi 112 atau BPBD Makassar.',
        ], 201);
    }

    // Publik: lacak status dengan kode
    public function lacak(string $kode): JsonResponse
    {
        $permintaan = PermintaanJemput::where('kode_lacak', strtoupper(trim($kode)))->first();

        if (! $permintaan) {
            return response()->json(['message' => 'Kode tidak ditemukan. Periksa kembali kode lacakmu.'], 404);
        }

        return response()->json(Format::jemputPublik($permintaan));
    }

    // Tim evakuasi: daftar tugas, diurutkan dari skor prioritas tertinggi
    public function tugas(): JsonResponse
    {
        $aktif = PermintaanJemput::aktif()
            ->with(['rt.rw', 'tim', 'posko', 'area'])
            ->get()
            ->map(fn ($p) => Format::jemputTugas($p, $this->evakuasi->skorTotal($p)))
            ->sortByDesc('skor')
            ->values();

        $selesai = PermintaanJemput::whereNotIn('status', PermintaanJemput::STATUS_AKTIF)
            ->with(['rt.rw', 'tim', 'posko', 'area'])
            ->latest('selesai_at')
            ->take(10)
            ->get()
            ->map(fn ($p) => Format::jemputTugas($p, $p->skor_dasar))
            ->values();

        return response()->json([
            'aktif' => $aktif,
            'selesai' => $selesai,
        ]);
    }

    // Tim evakuasi: ubah status penjemputan
    public function updateStatus(Request $request, PermintaanJemput $permintaanJemput): JsonResponse
    {
        $data = $request->validate([
            'status' => ['required', Rule::in(['menuju_lokasi', 'berhasil_dievakuasi', 'dibatalkan'])],
            'posko_id' => ['nullable', 'integer', 'exists:posko,id'],
            'catatan' => ['nullable', 'string', 'max:255'],
        ]);

        $hasil = $this->evakuasi->ubahStatusJemput(
            $permintaanJemput,
            $data['status'],
            $request->user(),
            $data['posko_id'] ?? null,
            $data['catatan'] ?? null,
        );

        return response()->json(Format::jemputTugas($hasil, $this->evakuasi->skorTotal($hasil)));
    }
}
