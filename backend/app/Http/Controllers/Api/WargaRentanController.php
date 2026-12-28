<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\WargaRentan;
use App\Services\EvakuasiService;
use App\Support\Akses;
use App\Support\Format;
use App\Support\Siaga;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class WargaRentanController extends Controller
{
    public function __construct(protected EvakuasiService $evakuasi) {}

    protected function aturan(bool $wajib = true): array
    {
        $req = $wajib ? 'required' : 'sometimes';

        return [
            'rt_id' => [$wajib ? 'nullable' : 'sometimes', 'integer', 'exists:rts,id'],
            'area_id' => ['nullable', 'integer', 'exists:area_genang,id'],
            'nama_kk' => [$req, 'string', 'max:100'],
            'alamat' => [$req, 'string', 'max:255'],
            'lat' => ['nullable', 'numeric', 'between:-90,90'],
            'lng' => ['nullable', 'numeric', 'between:-180,180'],
            'kategori' => [$req, 'array', 'min:1'],
            'kategori.*' => [Rule::in(array_keys(Siaga::KONDISI))],
            'jumlah_orang' => [$req, 'integer', 'min:1', 'max:50'],
            'no_hp' => ['nullable', 'string', 'max:20'],
            'catatan' => ['nullable', 'string', 'max:255'],
        ];
    }

    public function index(Request $request): JsonResponse
    {
        $ids = Akses::rtIds($request->user());
        $urutan = ['butuh_jemput' => 0, 'belum' => 1, 'aman' => 2, 'sudah_mengungsi' => 3];

        $data = WargaRentan::query()
            ->with(['rt.rw', 'pemeriksa', 'area'])
            ->when($ids !== null, fn ($q) => $q->whereIn('rt_id', $ids))
            ->get()
            // Status cek dulu, lalu area yang kena air duluan
            ->sortBy(fn ($w) => ($urutan[$w->status_cek] ?? 9) * 10 + ($w->area?->zona ?? Siaga::ZONA_BAWAAN))
            ->map(fn ($w) => Format::wargaRentan($w))
            ->values();

        return response()->json($data);
    }

    public function store(Request $request): JsonResponse
    {
        $data = $request->validate($this->aturan());
        $user = $request->user();

        // Ketua RT otomatis memakai RT miliknya
        $data['rt_id'] = $data['rt_id'] ?? $user->rt_id;

        if (! $data['rt_id'] || ! Akses::bolehRt($user, (int) $data['rt_id'])) {
            return response()->json(['message' => 'RT tidak valid atau di luar wilayah Anda.'], 422);
        }

        $warga = WargaRentan::create($data);

        return response()->json(Format::wargaRentan($warga), 201);
    }

    public function update(Request $request, WargaRentan $wargaRentan): JsonResponse
    {
        if (! Akses::bolehRt($request->user(), $wargaRentan->rt_id)) {
            return response()->json(['message' => 'Data ini berada di luar wilayah Anda.'], 403);
        }

        $data = $request->validate($this->aturan(false));

        if (isset($data['rt_id']) && ! Akses::bolehRt($request->user(), (int) $data['rt_id'])) {
            return response()->json(['message' => 'RT tujuan di luar wilayah Anda.'], 422);
        }

        $wargaRentan->update($data);

        return response()->json(Format::wargaRentan($wargaRentan->fresh()));
    }

    // Cek kondisi saat Siaga. "butuh_jemput" otomatis membuat permintaan evakuasi.
    public function cek(Request $request, WargaRentan $wargaRentan): JsonResponse
    {
        if (! Akses::bolehRt($request->user(), $wargaRentan->rt_id)) {
            return response()->json(['message' => 'Data ini berada di luar wilayah Anda.'], 403);
        }

        $data = $request->validate([
            'status' => ['required', Rule::in(array_keys(Siaga::STATUS_CEK))],
            'ketinggian_air' => ['nullable', Rule::in(array_keys(Siaga::KETINGGIAN))],
        ]);

        [$warga, $permintaan] = $this->evakuasi->cekWargaRentan(
            $wargaRentan,
            $data['status'],
            $request->user(),
            $data['ketinggian_air'] ?? null,
        );

        return response()->json([
            'warga' => Format::wargaRentan($warga),
            'permintaanJemput' => $permintaan ? ['kode' => $permintaan->kode_lacak, 'status' => $permintaan->status] : null,
        ]);
    }

    public function destroy(Request $request, WargaRentan $wargaRentan): JsonResponse
    {
        if (! Akses::bolehRt($request->user(), $wargaRentan->rt_id)) {
            return response()->json(['message' => 'Data ini berada di luar wilayah Anda.'], 403);
        }

        $wargaRentan->delete();

        return response()->json(['message' => 'Data warga rentan dihapus.']);
    }
}
