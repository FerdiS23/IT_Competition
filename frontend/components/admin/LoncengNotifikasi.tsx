"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Bell } from "@/components/ikon";
import { apiPetugas, kirimJson, type Notifikasi } from "@/lib/admin";

// Lonceng di bilah atas panel petugas, diperbarui tiap 30 detik
export default function LoncengNotifikasi() {
  const router = useRouter();
  const [data, setData] = useState<{ belumDibaca: number; data: Notifikasi[] } | null>(null);
  const [terbuka, setTerbuka] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  const muat = useCallback(() => {
    apiPetugas<{ belumDibaca: number; data: Notifikasi[] }>("/notifikasi").then(setData).catch(() => {});
  }, []);

  useEffect(() => {
    muat();
    const id = setInterval(muat, 30_000);
    return () => clearInterval(id);
  }, [muat]);

  useEffect(() => {
    const tutup = (e: MouseEvent) => ref.current && !ref.current.contains(e.target as Node) && setTerbuka(false);
    document.addEventListener("mousedown", tutup);
    return () => document.removeEventListener("mousedown", tutup);
  }, []);

  const buka = async (n: Notifikasi) => {
    setTerbuka(false);
    if (!n.dibaca) {
      kirimJson(`/notifikasi/${n.id}/baca`, "PATCH").then(muat).catch(() => {});
    }
    if (n.tautan) router.push(n.tautan.startsWith("/admin") ? n.tautan : `/admin${n.tautan}`);
  };

  const bacaSemua = async () => {
    await kirimJson("/notifikasi/baca-semua", "PATCH").catch(() => {});
    muat();
  };

  const jumlah = data?.belumDibaca ?? 0;

  return (
    <div className="relative" ref={ref}>
      <button
        type="button"
        onClick={() => setTerbuka((t) => !t)}
        aria-label={jumlah ? `Notifikasi, ${jumlah} belum dibaca` : "Notifikasi"}
        aria-expanded={terbuka}
        className="relative grid h-10 w-10 place-items-center rounded-xl bg-white text-slate-600 ring-1 ring-slate-200 hover:bg-slate-50"
      >
        <Bell className="h-5 w-5" />
        {jumlah > 0 && (
          <span className="absolute -right-1.5 -top-1.5 grid h-5 min-w-5 place-items-center rounded-full bg-brand-500 px-1 text-xs font-bold text-white">
            {jumlah > 9 ? "9+" : jumlah}
          </span>
        )}
      </button>

      {terbuka && (
        <div className="absolute right-0 z-50 mt-2 w-[min(360px,calc(100vw-2rem))] overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xl">
          <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3">
            <p className="text-sm font-bold text-slate-900">Notifikasi</p>
            {jumlah > 0 && (
              <button type="button" onClick={bacaSemua} className="text-xs font-semibold text-blue-600 hover:underline">
                Tandai semua dibaca
              </button>
            )}
          </div>
          <ul className="max-h-[420px] overflow-y-auto">
            {!data?.data.length && <li className="px-4 py-8 text-center text-sm text-slate-500">Belum ada notifikasi.</li>}
            {data?.data.map((n) => (
              <li key={n.id}>
                <button type="button" onClick={() => buka(n)} className={`flex w-full gap-3 px-4 py-3 text-left hover:bg-slate-50 ${n.dibaca ? "" : "bg-blue-50/50"}`}>
                  <span className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${n.dibaca ? "bg-transparent" : n.tipe === "peringatan" ? "bg-red-500" : "bg-brand-500"}`} />
                  <span className="min-w-0">
                    <span className="block text-sm font-semibold text-slate-900">{n.judul}</span>
                    <span className="mt-0.5 block text-xs leading-relaxed text-slate-600">{n.pesan}</span>
                    <span className="mt-1 block text-xs text-slate-500">{n.waktu}</span>
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
