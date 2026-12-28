<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Laporan;
use App\Models\User;
use App\Services\NotifikasiService;
use App\Services\PeringatanService;
use App\Support\Akses;
use App\Support\Format;
use App\Support\Siaga;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Cache;
use Illuminate\Validation\Rule;

class LaporanController extends Controller
{
    public function __construct(
        protected PeringatanService $peringatan,
        protected NotifikasiService $notifikasi,
    ) {}

    // Publik: lapor genangan atau saluran tersumbat
    public function store(Request $request): JsonResponse
    {
        $data = $request->validate([
            'jenis' => ['required', Rule::in(['genangan', 'saluran'])],
            'rt_id' => ['required', 'integer', 'exists:rts,id'],
            'area_id' => ['nullable', 'integer', 'exists:area_genang,id'],
            'ketinggian' => ['required_if:jenis,genangan', 'nullable', Rule::in(array_keys(Siaga::KETINGGIAN))],
            'penyebab' => ['nullable', Rule::in(array_keys(Siaga::PENYEBAB))],
            'lat' => ['nullable', 'numeric', 'between:-90,90'],
            'lng' => ['nullable', 'numeric', 'between:-180,180'],
            'deskripsi' => ['nullable', 'string', 'max:500'],
            'nama_pelapor' => ['nullable', 'string', 'max:100'],
            'no_hp' => ['nullable', 'string', 'max:20'],
            // Foto wajib untuk genangan supaya petugas bisa memvalidasi dengan benar
            'foto' => ['required_if:jenis,genangan', 'nullable', 'image', 'max:4096'],
        ], ['foto.required_if' => 'Foto wajib dilampirkan untuk laporan genangan.']);

        if ($request->hasFile('foto')) {
            $data['foto'] = $request->file('foto')->store('laporan', 'public');
        }

        $data['kedaluwarsa_at'] = $data['jenis'] === 'genangan' ? now()->addHours(Laporan::MASA_BERLAKU_JAM) : null;
        $data['status'] = 'menunggu';

        $laporan = Laporan::create($data);

        $rt = $laporan->rt;

        $jenis = $laporan->jenis === 'genangan' ? 'genangan' : 'saluran tersumbat';
        $this->notifikasi->kirim(
            User::pengurusRt($rt)->get(),
            "Laporan {$jenis} baru",
            "Ada laporan {$jenis} di {$rt->nama} yang perlu diverifikasi.",
            'laporan',
            '/laporan'
        );

        return response()->json([
            'id' => $laporan->id,
            'kunci' => $laporan->kunciLacak(),
            'pesan' => 'Terima kasih, laporanmu akan diverifikasi oleh Ketua RT.',
        ], 201);
    }

    // Publik: pelapor melihat perkembangan laporannya memakai kunci dari store()
    public function lacak(Request $request, Laporan $laporan): JsonResponse
    {
        if (! hash_equals($laporan->kunciLacak(), (string) $request->query('kunci'))) {
            return response()->json(['message' => 'Laporan tidak ditemukan.'], 404);
        }

        return response()->json(Format::laporanSaya($laporan));
    }

    // Publik: warga lain mengonfirmasi laporan ("benar, di sini juga")
    public function konfirmasi(Request $request, Laporan $laporan): JsonResponse
    {
        if ($laporan->status !== 'terverifikasi' || ! $laporan->masihAktif()) {
            return response()->json(['message' => 'Laporan ini sudah tidak aktif.'], 409);
        }

        // Satu perangkat satu konfirmasi. Tanpa kode perangkat, dikenali dari alamat jaringannya.
        $perangkat = $request->validate(['perangkat' => ['nullable', 'string', 'max:64']])['perangkat'] ?? $request->ip();

        if (! Cache::add("konfirmasi:{$laporan->id}:".sha1($perangkat), true, now()->addDay())) {
            return response()->json(['message' => 'Kamu sudah mengonfirmasi laporan ini.'], 409);
        }

        $laporan->increment('jumlah_konfirmasi');

        // Konfirmasi memperpanjang masa berlaku. Data demo tanpa kedaluwarsa dibiarkan.
        if ($laporan->kedaluwarsa_at !== null) {
            $laporan->update(['kedaluwarsa_at' => now()->addHours(Laporan::MASA_BERLAKU_JAM)]);
        }

        return response()->json(['jumlahKonfirmasi' => $laporan->fresh()->jumlah_konfirmasi]);
    }

    // Petugas: daftar laporan sesuai wilayahnya
    public function indexPetugas(Request $request): JsonResponse
    {
        $ids = Akses::rtIds($request->user());

        $data = Laporan::query()
            ->with(['rt.rw', 'area'])
            ->when($ids !== null, fn ($q) => $q->whereIn('rt_id', $ids))
            ->when($request->filled('status'), fn ($q) => $q->where('status', (string) $request->input('status')))
            ->when($request->filled('jenis'), fn ($q) => $q->where('jenis', (string) $request->input('jenis')))
            ->latest()
            ->get()
            ->map(fn ($l) => Format::laporan($l, true));

        return response()->json($data);
    }

    public function verifikasi(Request $request, Laporan $laporan): JsonResponse
    {
        if (! Akses::bolehRt($request->user(), $laporan->rt_id)) {
            return response()->json(['message' => 'Laporan ini berada di luar wilayah Anda.'], 403);
        }

        $data = $request->validate([
            'status' => ['required', Rule::in(['terverifikasi', 'ditolak', 'diteruskan', 'selesai'])],
            'alasan' => ['required_if:status,ditolak', 'nullable', 'string', 'max:150'],
        ], ['alasan.required_if' => 'Pilih alasan penolakan.']);

        $baruTerverifikasi = $data['status'] === 'terverifikasi' && $laporan->status !== 'terverifikasi';

        $statusSebelum = $this->peringatan->statusRw();

        $laporan->update([
            'status' => $data['status'],
            'alasan_tolak' => $data['status'] === 'ditolak' ? $data['alasan'] : null,
            'diverifikasi_oleh' => $request->user()->id,
        ]);

        // Laporan satu lorong menjadi peringatan bagi lorong berikutnya
        if ($baruTerverifikasi && $laporan->jenis === 'genangan') {
            $this->peringatan->peringatkanStatusNaik($laporan, $statusSebelum);
            $this->peringatan->peringatkanAreaBerikutnya($laporan);
        }

        return response()->json(Format::laporan($laporan->fresh(['rt.rw', 'area']), true));
    }
}
