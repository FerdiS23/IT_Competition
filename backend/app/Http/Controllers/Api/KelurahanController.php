<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\KejadianBanjir;
use App\Models\Laporan;
use App\Models\PermintaanJemput;
use App\Models\Posko;
use App\Models\Rt;
use App\Models\Rw;
use App\Models\User;
use App\Models\WargaRentan;
use App\Services\SiagaService;
use App\Support\Format;
use App\Support\Siaga;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

// Khusus admin kelurahan
class KelurahanController extends Controller
{
    public function dashboard(SiagaService $siaga): JsonResponse
    {
        $statusRw = $siaga->statusRw();
        $posko = Posko::all();
        $jemput = PermintaanJemput::selectRaw('status, COUNT(*) as jumlah')->groupBy('status')->pluck('jumlah', 'status');

        $rekapRw = Rw::with('kejadianBanjir')->orderBy('nama')->get()->map(function ($rw) use ($statusRw) {
            $kejadian = $rw->kejadianBanjir;
            $penyebab = $kejadian->pluck('penyebab')->flatten()->filter()->countBy()->sortDesc();
            $kodePenyebab = $penyebab->keys()->first();

            return [
                'rw' => $rw->nama,
                'status' => $statusRw[$rw->id] ?? 'normal',
                'jumlahKejadian' => $kejadian->count(),
                'rumahTerdampak' => (int) $kejadian->sum('rumah_terdampak'),
                'totalPengungsi' => (int) $kejadian->sum('jumlah_pengungsi'),
                'totalEvakuasi' => (int) $kejadian->sum('jumlah_evakuasi'),
                'penyebabTerbanyak' => $kodePenyebab ? (Siaga::PENYEBAB[$kodePenyebab] ?? $kodePenyebab) : null,
                'kejadianTerakhir' => $kejadian->sortByDesc('tanggal')->first()?->tanggal?->format('Y-m-d'),
            ];
        });

        return response()->json([
            'statusUtama' => Siaga::tertinggi($statusRw),
            'jemput' => [
                'diterima' => (int) ($jemput['diterima'] ?? 0),
                'menujuLokasi' => (int) ($jemput['menuju_lokasi'] ?? 0),
                'berhasilDievakuasi' => (int) ($jemput['berhasil_dievakuasi'] ?? 0),
                'dibatalkan' => (int) ($jemput['dibatalkan'] ?? 0),
            ],
            'genanganAktif' => Laporan::aktif()->where('jenis', 'genangan')->where('status', 'terverifikasi')->count(),
            'laporanMenunggu' => Laporan::where('status', 'menunggu')->count(),
            'totalPengungsi' => (int) $posko->sum('terisi'),
            'sisaKapasitas' => (int) $posko->where('status', '!=', 'tutup')->sum(fn ($p) => $p->sisaKapasitas()),
            'wargaRentan' => [
                'total' => WargaRentan::count(),
                'butuhJemput' => WargaRentan::where('status_cek', 'butuh_jemput')->count(),
                'belumDicek' => WargaRentan::where('status_cek', 'belum')->count(),
            ],
            'rekapRw' => $rekapRw,
        ]);
    }

    public function users(): JsonResponse
    {
        return response()->json(
            User::with(['rw', 'rt'])->orderBy('role')->orderBy('name')->get()->map(fn ($u) => Format::user($u))
        );
    }

    public function storeUser(Request $request): JsonResponse
    {
        $data = $request->validate([
            'name' => ['required', 'string', 'max:100'],
            'email' => ['required', 'email', 'max:150', 'unique:users,email'],
            'password' => ['required', 'string', 'min:8'],
            'role' => ['required', Rule::in(array_keys(Siaga::ROLE_LABEL))],
            'no_hp' => ['nullable', 'string', 'max:20'],
            'rw_id' => ['nullable', 'integer', 'exists:rws,id'],
            'rt_id' => ['nullable', 'integer', 'exists:rts,id'],
        ]);

        // RW mengikuti RT yang dipilih
        if (! empty($data['rt_id'])) {
            $data['rw_id'] = Rt::whereKey($data['rt_id'])->value('rw_id');
        }

        $user = User::create($data);

        return response()->json(Format::user($user), 201);
    }

    public function destroyUser(Request $request, User $user): JsonResponse
    {
        if ((int) $user->id === (int) $request->user()->id) {
            return response()->json(['message' => 'Anda tidak bisa menghapus akun sendiri.'], 422);
        }

        $user->tokens()->delete();
        $user->delete();

        return response()->json(['message' => 'Akun dihapus.']);
    }

    public function kejadian(): JsonResponse
    {
        return response()->json(
            KejadianBanjir::with('rw')->orderByDesc('tanggal')->get()->map(fn ($k) => Format::kejadian($k))
        );
    }

    public function storeKejadian(Request $request): JsonResponse
    {
        $data = $request->validate([
            'rw_id' => ['required', 'integer', 'exists:rws,id'],
            'tanggal' => ['required', 'date'],
            'ketinggian_maks' => ['nullable', 'numeric', 'min:0', 'max:10'],
            'rumah_terdampak' => ['nullable', 'integer', 'min:0'],
            'jumlah_pengungsi' => ['nullable', 'integer', 'min:0'],
            'jumlah_evakuasi' => ['nullable', 'integer', 'min:0'],
            'penyebab' => ['nullable', 'array'],
            'penyebab.*' => [Rule::in(array_keys(Siaga::PENYEBAB))],
            'catatan' => ['nullable', 'string', 'max:1000'],
        ]);

        $kejadian = KejadianBanjir::create($data);

        return response()->json(Format::kejadian($kejadian), 201);
    }
}
