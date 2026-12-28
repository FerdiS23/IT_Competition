"use client";

import { useState } from "react";
import { Ban, CircleCheck, Tent } from "@/components/ikon";
import type { PoskoData, TugasJemput } from "@/lib/admin";
import { useData } from "./useData";
import { Label, Tombol, kelasInput } from "./ui";

// Isi dialog saat evakuasi selesai: memilih posko tujuan
export function FormSelesai({ t, onKirim }: { t: TugasJemput; onKirim: (poskoId: number | null, catatan: string) => Promise<void> }) {
  const posko = useData<PoskoData[]>("/posko");
  const [pilih, setPilih] = useState<number | null>(null);
  const [catatan, setCatatan] = useState("");
  const [memuat, setMemuat] = useState(false);

  return (
    <div className="space-y-4">
      <p className="text-sm text-slate-600">
        {t.jumlahOrang} orang dari <span className="font-semibold">{t.alamatPatokan}</span> dibawa ke posko mana? Jumlah pengungsi di posko akan bertambah otomatis.
      </p>
      {posko.memuat && !posko.data && <p className="text-sm text-slate-500">Memuat daftar posko...</p>}
      <div className="space-y-2" role="radiogroup" aria-label="Posko tujuan">
        {posko.data?.map((k) => {
          const sisa = k.kapasitas - k.terisi;
          const tutup = k.status === "tutup";
          const cukup = sisa >= t.jumlahOrang;
          return (
            <button
              key={k.id}
              type="button"
              role="radio"
              aria-checked={pilih === k.dbId}
              disabled={tutup}
              onClick={() => setPilih(k.dbId)}
              className={`flex w-full items-center justify-between gap-3 rounded-xl border px-3.5 py-3 text-left transition disabled:opacity-50 ${
                pilih === k.dbId ? "border-emerald-500 bg-emerald-50 ring-1 ring-emerald-500" : "border-slate-200 hover:bg-slate-50"
              }`}
            >
              <span className="flex min-w-0 items-center gap-2.5">
                <Tent className="h-4 w-4 shrink-0 text-emerald-600" />
                <span className="min-w-0">
                  <span className="block truncate text-sm font-semibold text-slate-900">{k.nama}</span>
                  <span className="block truncate text-xs text-slate-500">{k.alamat ?? k.rw}</span>
                </span>
              </span>
              <span className={`shrink-0 text-xs font-bold ${tutup ? "text-slate-500" : cukup ? "text-emerald-700" : "text-red-600"}`}>
                {tutup ? "Tutup" : `Sisa ${Math.max(0, sisa)}`}
              </span>
            </button>
          );
        })}
      </div>
      <div>
        <Label htmlFor="catatan-selesai">Catatan (tidak wajib)</Label>
        <input id="catatan-selesai" value={catatan} onChange={(e) => setCatatan(e.target.value)} placeholder="Contoh: lansia dibantu tandu, semua selamat" className={kelasInput} />
      </div>
      <Tombol
        varian="hijau"
        ikon={CircleCheck}
        memuat={memuat}
        disabled={pilih === null}
        className="w-full py-3"
        onClick={async () => {
          setMemuat(true);
          await onKirim(pilih, catatan);
          setMemuat(false);
        }}
      >
        Konfirmasi evakuasi selesai
      </Tombol>
    </div>
  );
}

// Isi dialog saat permintaan dibatalkan: memilih alasan
export function FormBatal({ onKirim }: { onKirim: (catatan: string) => Promise<void> }) {
  const [alasan, setAlasan] = useState("");
  const [memuat, setMemuat] = useState(false);
  const PILIHAN = ["Warga sudah mengungsi sendiri", "Permintaan ganda", "Tidak bisa dihubungi dan lokasi kosong", "Laporan tidak benar"];

  return (
    <div className="space-y-3">
      <p className="text-sm text-slate-600">Pilih atau tulis alasan pembatalan. Alasan ini tampil di halaman lacak warga.</p>
      <div className="flex flex-wrap gap-2">
        {PILIHAN.map((p) => (
          <button key={p} type="button" onClick={() => setAlasan(p)} className={`rounded-full border px-3 py-1.5 text-xs font-semibold ${alasan === p ? "border-navy-900 bg-navy-900 text-white" : "border-slate-200 text-slate-600 hover:bg-slate-50"}`}>
            {p}
          </button>
        ))}
      </div>
      <input value={alasan} onChange={(e) => setAlasan(e.target.value)} aria-label="Alasan pembatalan" placeholder="Alasan pembatalan" className={kelasInput} />
      <Tombol
        varian="bahaya"
        ikon={Ban}
        memuat={memuat}
        disabled={!alasan.trim()}
        className="w-full py-3"
        onClick={async () => {
          setMemuat(true);
          await onKirim(alasan.trim());
          setMemuat(false);
        }}
      >
        Batalkan permintaan
      </Tombol>
    </div>
  );
}
