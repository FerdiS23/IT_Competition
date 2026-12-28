<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\AreaGenang;
use App\Models\Laporan;
use App\Services\EvakuasiService;
use App\Support\AnalisisGenang;
use App\Support\Format;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

// Zona Genang: urutan area yang kena air duluan
class AreaGenangController extends Controller
{
    public function __construct(protected EvakuasiService $evakuasi) {}

    // Publik: dipakai di formulir jemput dan halaman peta
    public function index(): JsonResponse
    {
        return response()->json(
            AreaGenang::with('rw')->orderBy('zona')->orderBy('id')->get()->map(fn ($a) => Format::area($a))
        );
    }

    // Admin: usulan zona dari pola laporan warga yang sudah terverifikasi
    public function analisis(): JsonResponse
    {
        $laporan = Laporan::where('jenis', 'genangan')
            ->whereIn('status', ['terverifikasi', 'diteruskan', 'selesai'])
            ->whereNotNull('area_id')
            ->get(['area_id', 'created_at'])
            ->map(fn ($l) => ['area_id' => (int) $l->area_id, 'waktu' => $l->created_at->getTimestamp()])
            ->all();

        $hasil = AnalisisGenang::hitung($laporan);

        return response()->json([
            'totalKejadian' => $hasil['totalKejadian'],
            'minimalKejadian' => AnalisisGenang::MINIMAL_KEJADIAN,
            'data' => AreaGenang::with('rw')->orderBy('id')->get()->map(function ($a) use ($hasil) {
                $h = $hasil['area'][$a->id] ?? ['laporan' => 0, 'muncul' => 0, 'duluan' => 0, 'usulan' => null];

                return [
                    'areaId' => $a->id,
                    'nama' => $a->nama,
                    'zonaSekarang' => $a->zona,
                    'usulan' => $h['usulan'],
                    'jumlahLaporan' => $h['laporan'],
                    'kejadianMuncul' => $h['muncul'],
                    'kejadianDuluan' => $h['duluan'],
                ];
            })->sortByDesc('kejadianDuluan')->values(),
        ]);
    }

    public function store(Request $request): JsonResponse
    {
        $data = $request->validate([
            'rw_id' => ['required', 'integer', 'exists:rws,id'],
            'nama' => ['required', 'string', 'max:100', Rule::unique('area_genang')->where('rw_id', $request->input('rw_id'))],
            'zona' => ['required', 'integer', 'between:1,3'],
            'catatan' => ['nullable', 'string', 'max:255'],
        ]);

        return response()->json(Format::area(AreaGenang::create($data)), 201);
    }

    public function update(Request $request, AreaGenang $areaGenang): JsonResponse
    {
        $data = $request->validate([
            'zona' => ['sometimes', 'integer', 'between:1,3'],
            'catatan' => ['sometimes', 'nullable', 'string', 'max:255'],
        ]);

        $areaGenang->update($data);

        // Zona berubah: skor permintaan yang masih aktif di area ini ikut diperbarui
        $this->evakuasi->hitungUlangSkorArea($areaGenang);

        return response()->json(Format::area($areaGenang->fresh()));
    }

    public function destroy(AreaGenang $areaGenang): JsonResponse
    {
        $areaGenang->delete();

        return response()->json(['message' => 'Area dihapus.']);
    }
}
