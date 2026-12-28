<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Notifikasi;
use App\Support\Format;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class NotifikasiController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $query = $request->user()->notifikasi();

        return response()->json([
            'belumDibaca' => (clone $query)->whereNull('dibaca_at')->count(),
            'data' => $query->latest()->take(30)->get()->map(fn ($n) => Format::notifikasi($n)),
        ]);
    }

    public function baca(Request $request, Notifikasi $notifikasi): JsonResponse
    {
        if ((int) $notifikasi->user_id !== (int) $request->user()->id) {
            return response()->json(['message' => 'Notifikasi tidak ditemukan.'], 404);
        }

        $notifikasi->update(['dibaca_at' => now()]);

        return response()->json(Format::notifikasi($notifikasi));
    }

    public function bacaSemua(Request $request): JsonResponse
    {
        $request->user()->notifikasi()->whereNull('dibaca_at')->update(['dibaca_at' => now()]);

        return response()->json(['message' => 'Semua notifikasi ditandai sudah dibaca.']);
    }
}
