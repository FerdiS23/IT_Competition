<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Posko;
use App\Models\User;
use App\Support\Format;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rule;

class PoskoController extends Controller
{
    protected function boleh(User $user, Posko $posko): bool
    {
        return $user->role === 'admin_kelurahan' || (int) $posko->pengelola_id === (int) $user->id;
    }

    // Posko yang dikelola petugas yang sedang login (admin: semua posko)
    public function mine(Request $request): JsonResponse
    {
        $user = $request->user();

        $data = Posko::with(['rw', 'kebutuhan', 'pengelola'])
            ->when($user->role !== 'admin_kelurahan', fn ($q) => $q->where('pengelola_id', $user->id))
            ->orderBy('kode')
            ->get()
            ->map(fn ($k) => Format::posko($k, true));

        return response()->json($data);
    }

    // Aturan data posko yang hanya boleh diatur admin kelurahan
    protected function aturanProfil(bool $baru): array
    {
        $wajib = $baru ? 'required' : 'sometimes';

        return [
            'nama' => [$wajib, 'string', 'max:150'],
            'alamat' => ['sometimes', 'nullable', 'string', 'max:255'],
            'rw_id' => ['sometimes', 'nullable', 'integer', 'exists:rws,id'],
            'lat' => ['sometimes', 'nullable', 'numeric', 'between:-90,90'],
            'lng' => ['sometimes', 'nullable', 'numeric', 'between:-180,180'],
            'pengelola_id' => ['sometimes', 'nullable', 'integer', Rule::exists('users', 'id')->where('role', 'pengelola_posko')],
        ];
    }

    // Admin: menetapkan tempat pengungsian baru
    public function store(Request $request): JsonResponse
    {
        $data = $request->validate($this->aturanProfil(true) + [
            'kapasitas' => ['required', 'integer', 'min:1', 'max:5000'],
        ]);

        $posko = DB::transaction(function () use ($data) {
            // Kode berikutnya: K1, K2, K3, ...
            $terakhir = Posko::lockForUpdate()->pluck('kode')->map(fn ($k) => (int) preg_replace('/\D/', '', $k))->max() ?? 0;

            return Posko::create($data + ['kode' => 'K'.($terakhir + 1), 'terisi' => 0, 'status' => 'buka']);
        });

        return response()->json(Format::posko($posko, true), 201);
    }

    // Admin: menghapus posko. Posko yang masih berisi pengungsi tidak bisa dihapus.
    public function destroy(Posko $posko): JsonResponse
    {
        if ($posko->terisi > 0) {
            return response()->json(['message' => "Posko ini masih berisi {$posko->terisi} pengungsi. Pindahkan dulu, atau pilih Tutup posko."], 409);
        }

        $posko->delete();

        return response()->json(['message' => 'Posko dihapus.']);
    }

    public function update(Request $request, Posko $posko): JsonResponse
    {
        if (! $this->boleh($request->user(), $posko)) {
            return response()->json(['message' => 'Anda bukan pengelola posko ini.'], 403);
        }

        $data = $request->validate([
            'status' => ['sometimes', Rule::in(['buka', 'hampir-penuh', 'penuh', 'tutup'])],
            'kapasitas' => ['sometimes', 'integer', 'min:1', 'max:5000'],
            'terisi' => ['sometimes', 'integer', 'min:0', 'max:5000'],
        ] + ($request->user()->role === 'admin_kelurahan' ? $this->aturanProfil(false) : []));

        $posko->fill($data);

        // Jika status tidak diisi manual, status dihitung dari keterisian
        if (! array_key_exists('status', $data)) {
            $posko->perbaruiStatusOtomatis();
        }

        $posko->save();

        return response()->json(Format::posko($posko->fresh(['rw', 'kebutuhan', 'pengelola']), true));
    }

    // Mengganti seluruh daftar kebutuhan posko
    public function kebutuhan(Request $request, Posko $posko): JsonResponse
    {
        if (! $this->boleh($request->user(), $posko)) {
            return response()->json(['message' => 'Anda bukan pengelola posko ini.'], 403);
        }

        $data = $request->validate([
            'items' => ['present', 'array'],
            'items.*.nama_barang' => ['required', 'string', 'max:100'],
            'items.*.status' => ['required', Rule::in(['dibutuhkan', 'cukup', 'berlebih'])],
        ]);

        DB::transaction(function () use ($posko, $data) {
            $posko->kebutuhan()->delete();
            foreach ($data['items'] as $item) {
                $posko->kebutuhan()->create($item);
            }
        });

        return response()->json(Format::posko($posko->fresh(['rw', 'kebutuhan']), true));
    }
}
