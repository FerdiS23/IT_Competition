"use client";

import { useEffect, useMemo, useState } from "react";
import { Camera, CircleCheck, LoaderCircle } from "@/components/ikon";
import { kecilkanFoto } from "@/lib/foto";
import GambarKetinggian from "./GambarKetinggian";

// Potongan formulir yang dipakai bersama oleh Jemput Evakuasi dan Lapor Genangan

export const kelasInput =
  "w-full rounded-xl border border-slate-300 bg-white px-3.5 py-3 text-base text-slate-900 outline-none transition placeholder:text-slate-500 focus:border-blue-500 focus:ring-2 focus:ring-blue-100";

export function Bagian({ nomor, judul, children }: { nomor: number; judul: string; children: React.ReactNode }) {
  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-6">
      <h2 className="mb-5 flex items-center gap-3 text-lg font-bold text-slate-900">
        <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-navy-900 text-sm text-white">{nomor}</span>
        {judul}
      </h2>
      {children}
    </section>
  );
}

export function PesanGalat({ id, pesan }: { id: string; pesan?: string }) {
  return (
    <p id={id} className="mt-1.5 text-sm font-semibold text-red-700" aria-live="polite">
      {pesan}
    </p>
  );
}

// Pilihan bergambar kolom air (dipakai untuk ketinggian air)
export function PilihKetinggian({
  pilihan,
  nilai,
  onChange,
  idGalat,
}: {
  pilihan: readonly { id: string; label: string; tinggi: number }[];
  nilai: string;
  onChange: (v: string) => void;
  idGalat: string;
}) {
  return (
    <div className="grid grid-cols-3 gap-2 sm:grid-cols-5" role="radiogroup" aria-label="Ketinggian air" aria-describedby={idGalat}>
      {pilihan.map((k) => {
        const dipilih = nilai === k.id;
        return (
          <button
            key={k.id}
            type="button"
            role="radio"
            aria-checked={dipilih}
            onClick={() => onChange(k.id)}
            className={`flex flex-col items-center gap-2 rounded-xl border px-2 py-3 text-sm font-semibold transition ${
              dipilih ? "border-blue-600 bg-blue-50 text-blue-700 ring-1 ring-blue-600" : "border-slate-300 text-slate-700 hover:bg-slate-50"
            }`}
          >
            <GambarKetinggian tinggi={k.tinggi} />
            {k.label}
          </button>
        );
      })}
    </div>
  );
}

// Unggah foto: diperkecil di HP, lalu ditampilkan supaya warga yakin fotonya benar
export function UnggahFoto({ foto, onChange, idGalat }: { foto: File | null; onChange: (f: File | null) => void; idGalat: string }) {
  const [memproses, setMemproses] = useState(false);
  const pratinjau = useMemo(() => (foto ? URL.createObjectURL(foto) : null), [foto]);

  useEffect(() => {
    if (pratinjau) return () => URL.revokeObjectURL(pratinjau);
  }, [pratinjau]);

  const pilih = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = ""; // supaya foto yang sama bisa dipilih lagi
    if (!file) return;
    setMemproses(true);
    onChange(await kecilkanFoto(file));
    setMemproses(false);
  };

  return (
    <div className="mt-1.5">
      {pratinjau ? (
        <div className="flex items-center gap-3 rounded-xl border border-slate-300 p-2.5">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={pratinjau} alt="Foto yang akan dikirim" className="h-20 w-20 shrink-0 rounded-lg bg-slate-100 object-cover" />
          <div className="min-w-0 flex-1">
            <p className="flex items-center gap-1.5 text-sm font-semibold text-emerald-800">
              <CircleCheck className="h-5 w-5 shrink-0" /> Foto siap dikirim
            </p>
            <div className="mt-1.5 flex flex-wrap gap-2">
              <label
                htmlFor="foto"
                className="inline-flex min-h-[44px] cursor-pointer items-center rounded-lg border border-slate-300 px-3.5 text-sm font-semibold text-slate-800 hover:bg-slate-50"
              >
                Ganti
              </label>
              <button type="button" onClick={() => onChange(null)} className="min-h-[44px] rounded-lg px-3 text-sm font-semibold text-red-700 hover:bg-red-50">
                Hapus
              </button>
            </div>
          </div>
        </div>
      ) : (
        <label
          htmlFor="foto"
          className="flex min-h-[64px] cursor-pointer items-center gap-3 rounded-xl border border-dashed border-slate-400 px-4 py-3 text-base font-semibold text-slate-800 transition hover:bg-slate-50"
        >
          {memproses ? <LoaderCircle className="h-8 w-8 shrink-0 animate-spin text-blue-700" /> : <Camera className="h-8 w-8 shrink-0 text-blue-700" />}
          {memproses ? "Menyiapkan foto..." : "Ambil atau pilih foto"}
        </label>
      )}
      <input id="foto" type="file" accept="image/*" capture="environment" className="sr-only" aria-describedby={idGalat} onChange={pilih} />
    </div>
  );
}
