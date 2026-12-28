"use client";

import { useEffect, useState } from "react";
import { Check, ThumbsUp } from "@/components/ikon";
import { api, ApiError } from "@/lib/api";
import type { Genangan } from "@/lib/data";

const KUNCI = "siagagenang_konfirmasi";

function sudahDikirim(): number[] {
  try {
    return JSON.parse(localStorage.getItem(KUNCI) ?? "[]");
  } catch {
    return [];
  }
}

// Warga lain membenarkan laporan genangan yang sudah diverifikasi.
// Konfirmasi memperpanjang masa berlaku laporan; tiap HP hanya bisa sekali per laporan.
export default function TombolKonfirmasi({ genangan }: { genangan: Genangan }) {
  const { id } = genangan;
  const [jumlah, setJumlah] = useState(genangan.konfirmasi);
  const [sudah, setSudah] = useState(false);
  const [memuat, setMemuat] = useState(false);
  const [galat, setGalat] = useState<string | null>(null);

  useEffect(() => setSudah(id !== null && sudahDikirim().includes(id)), [id]);

  if (id === null) return null;

  const kirim = async () => {
    setMemuat(true);
    setGalat(null);
    try {
      const hasil = await api<{ jumlahKonfirmasi: number }>(`/laporan/${id}/konfirmasi`, { method: "POST" });
      setJumlah(hasil.jumlahKonfirmasi);
      setSudah(true);
      try {
        localStorage.setItem(KUNCI, JSON.stringify([...sudahDikirim(), id]));
      } catch {
        /* penyimpanan browser tidak tersedia */
      }
    } catch (err) {
      setGalat(err instanceof ApiError ? err.message : "Konfirmasi gagal dikirim. Coba lagi.");
    } finally {
      setMemuat(false);
    }
  };

  return (
    <div className="mt-3 border-t border-current/15 pt-3" aria-live="polite">
      <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
        {sudah ? (
          <span className="inline-flex min-h-[44px] items-center gap-2 text-sm font-bold">
            <Check className="h-4 w-4" /> Terima kasih, konfirmasimu tercatat
          </span>
        ) : (
          <button type="button" onClick={kirim} disabled={memuat} className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-white px-4 text-sm font-bold text-slate-900 ring-1 ring-slate-300 transition-colors hover:bg-slate-50 disabled:opacity-60">
            <ThumbsUp className="h-4 w-4" /> {memuat ? "Mengirim..." : "Benar, masih tergenang"}
          </button>
        )}
        <span className="text-sm">{jumlah > 0 ? `${jumlah} warga mengonfirmasi` : "Belum ada yang mengonfirmasi"}</span>
      </div>
      {galat && (
        <p role="alert" className="mt-2 text-sm font-semibold text-red-800">
          {galat}
        </p>
      )}
    </div>
  );
}
