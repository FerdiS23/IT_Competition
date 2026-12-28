"use client";

import { useEffect, useState } from "react";
import { CircleCheck, CircleX, Clock, Send, type Ikon } from "@/components/ikon";
import { api, ApiError, type LaporanSaya as Data, type StatusLaporanSaya } from "@/lib/api";
import { baca, KUNCI, tulis, useSimpanan } from "@/lib/simpanan";

export type LaporanTersimpan = { id: number; kunci: string };

const MAKS = 5;

export function ingatLaporan(baru: LaporanTersimpan) {
  tulis(KUNCI.laporan, [baru, ...(baca<LaporanTersimpan[]>(KUNCI.laporan) ?? [])].slice(0, MAKS));
}

const GAYA: Record<StatusLaporanSaya, { ikon: Ikon; warna: string }> = {
  menunggu: { ikon: Clock, warna: "text-amber-800" },
  terverifikasi: { ikon: CircleCheck, warna: "text-emerald-800" },
  diteruskan: { ikon: Send, warna: "text-blue-800" },
  selesai: { ikon: CircleCheck, warna: "text-emerald-800" },
  ditolak: { ikon: CircleX, warna: "text-red-800" },
};

// Perkembangan laporan yang dikirim dari HP ini, tanpa login
export default function LaporanSaya() {
  const [tersimpan] = useSimpanan<LaporanTersimpan[]>(KUNCI.laporan);
  const [daftar, setDaftar] = useState<Data[]>([]);

  useEffect(() => {
    if (!tersimpan?.length) return;
    let aktif = true;

    const muat = async () => {
      const hasil = await Promise.allSettled(tersimpan.map((l) => api<Data>(`/laporan/${l.id}/lacak?kunci=${l.kunci}`)));
      if (!aktif) return;
      setDaftar(hasil.flatMap((h) => (h.status === "fulfilled" ? [h.value] : [])));

      // Laporan yang sudah tidak ada di server tidak perlu ditanyakan lagi
      const hilang = tersimpan.filter((_, i) => {
        const h = hasil[i];
        return h.status === "rejected" && h.reason instanceof ApiError && h.reason.status === 404;
      });
      if (hilang.length)
        tulis(
          KUNCI.laporan,
          tersimpan.filter((l) => !hilang.includes(l)),
        );
    };

    muat();
    const id = setInterval(muat, 30_000);
    return () => {
      aktif = false;
      clearInterval(id);
    };
  }, [tersimpan]);

  if (!tersimpan?.length || daftar.length === 0) return null;

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5" aria-label="Laporanku">
      <h2 className="text-base font-bold text-slate-900">Laporanku</h2>
      <p className="mt-0.5 text-sm text-slate-600">Dikirim dari HP ini. Diperbarui otomatis.</p>
      <ul className="mt-3 divide-y divide-slate-200" aria-live="polite">
        {daftar.map((l) => {
          const { ikon: IkonStatus, warna } = GAYA[l.status];
          return (
            <li key={l.id} className="py-3 first:pt-0 last:pb-0">
              <p className="text-sm font-semibold text-slate-900">
                {l.jenis === "genangan" ? "Genangan" : "Saluran tersumbat"} di {l.lokasi}
              </p>
              <p className={`mt-1 flex items-center gap-1.5 text-sm font-semibold ${warna}`}>
                <IkonStatus className="h-5 w-5 shrink-0" /> {l.statusLabel}
              </p>
              {l.alasanTolak && <p className="mt-1 text-sm text-slate-700">Alasan: {l.alasanTolak}. Kamu boleh mengirim laporan baru.</p>}
              <p className="mt-1 text-sm text-slate-600">Dikirim {l.waktu}</p>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
