"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import { Inbox, LoaderCircle, TriangleAlert, X, type Ikon as TipeIkon } from "@/components/ikon";

// Komponen tampilan yang dipakai bersama di panel petugas

export const kelasInput =
  "w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none transition placeholder:text-slate-500 focus:border-blue-500 focus:ring-2 focus:ring-blue-100 disabled:bg-slate-50";

export function JudulHalaman({ judul, deskripsi, aksi }: { judul: string; deskripsi?: string; aksi?: React.ReactNode }) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 className="text-2xl font-extrabold tracking-tight text-slate-900">{judul}</h1>
        {deskripsi && <p className="mt-1 max-w-[65ch] text-sm leading-relaxed text-slate-600">{deskripsi}</p>}
      </div>
      {aksi && <div className="flex flex-wrap gap-2">{aksi}</div>}
    </div>
  );
}

export function Kartu({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return <section className={`min-w-0 rounded-2xl border border-slate-200 bg-white p-4 sm:p-5 ${className}`}>{children}</section>;
}

export function Lencana({ children, warna }: { children: React.ReactNode; warna: string }) {
  return <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold ring-1 ring-inset ${warna}`}>{children}</span>;
}

export function Stat({ label, nilai, keterangan, href, sorot = false }: { label: string; nilai: React.ReactNode; keterangan?: string; href: string; sorot?: boolean }) {
  return (
    <Link href={href} className="bg-white p-4 transition-colors hover:bg-slate-50 sm:p-5">
      <span className="flex items-center gap-2 text-sm font-medium text-slate-600">
        {sorot && <span className="h-2.5 w-2.5 shrink-0 rounded-full bg-red-600" title="Perlu ditangani" />}
        {label}
      </span>
      <span className="mt-1 block text-3xl font-extrabold tabular-nums tracking-tight text-slate-900">{nilai}</span>
      {keterangan && <span className="mt-1 block text-sm text-slate-600">{keterangan}</span>}
    </Link>
  );
}

// Pembungkus Stat: satu panel dengan garis pemisah
export function BarisStat({ children }: { children: React.ReactNode }) {
  return <div className="grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-slate-200 bg-slate-200 lg:grid-cols-4">{children}</div>;
}

type VarianTombol = "utama" | "oranye" | "hijau" | "garis" | "bahaya" | "teks";

const KELAS_TOMBOL: Record<VarianTombol, string> = {
  utama: "bg-navy-900 text-white hover:bg-navy-800",
  oranye: "bg-brand-500 text-white hover:bg-brand-600",
  hijau: "bg-emerald-600 text-white hover:bg-emerald-700",
  garis: "border border-slate-200 bg-white text-slate-700 hover:bg-slate-50",
  bahaya: "border border-red-200 bg-white text-red-600 hover:bg-red-50",
  teks: "text-blue-600 hover:bg-blue-50",
};

export function Tombol({
  varian = "utama",
  memuat = false,
  ikon: Ikon,
  children,
  className = "",
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement> & { varian?: VarianTombol; memuat?: boolean; ikon?: TipeIkon }) {
  return (
    <button
      type="button"
      {...props}
      disabled={props.disabled || memuat}
      className={`inline-flex items-center justify-center gap-2 min-h-[40px] rounded-xl px-3.5 py-2 text-sm font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-60 ${KELAS_TOMBOL[varian]} ${className}`}
    >
      {memuat ? <LoaderCircle className="h-4 w-4 animate-spin" /> : Ikon ? <Ikon className="h-4 w-4" /> : null}
      {children}
    </button>
  );
}

export function Memuat({ teks = "Memuat data..." }: { teks?: string }) {
  return (
    <div className="flex items-center justify-center gap-2 rounded-2xl border border-slate-200 bg-white p-10 text-sm text-slate-500">
      <LoaderCircle className="h-4 w-4 animate-spin" /> {teks}
    </div>
  );
}

export function GagalMuat({ pesan, coba }: { pesan: string; coba?: () => void }) {
  return (
    <div className="flex flex-wrap items-center gap-2 rounded-2xl border border-red-200 bg-red-50 p-4 text-sm font-medium text-red-700" role="alert">
      <TriangleAlert className="h-4 w-4 shrink-0" />
      <span className="flex-1">{pesan}</span>
      {coba && (
        <button type="button" onClick={coba} className="rounded-lg px-2 py-1 font-semibold underline hover:bg-red-100">
          Coba lagi
        </button>
      )}
    </div>
  );
}

export function Kosong({ judul, isi, ikon: Ikon = Inbox }: { judul: string; isi?: string; ikon?: TipeIkon }) {
  return (
    <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center">
      <Ikon className="mx-auto h-12 w-12 text-slate-500" />
      <p className="mt-3 text-sm font-semibold text-slate-700">{judul}</p>
      {isi && <p className="mx-auto mt-1 max-w-sm text-xs text-slate-500">{isi}</p>}
    </div>
  );
}

// Tab filter berbentuk pil
export function TabPil<T extends string>({
  pilihan,
  nilai,
  onChange,
  label,
}: {
  pilihan: { id: T; label: string; jumlah?: number }[];
  nilai: T;
  onChange: (v: T) => void;
  label: string;
}) {
  return (
    <div className="-mx-1 flex gap-1.5 overflow-x-auto px-1 pb-1" role="tablist" aria-label={label}>
      {pilihan.map((p) => {
        const aktif = p.id === nilai;
        return (
          <button
            key={p.id}
            type="button"
            role="tab"
            aria-selected={aktif}
            onClick={() => onChange(p.id)}
            className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-3.5 py-1.5 text-sm font-semibold transition ${
              aktif ? "bg-navy-900 text-white" : "bg-white text-slate-600 ring-1 ring-slate-200 hover:bg-slate-50"
            }`}
          >
            {p.label}
            {p.jumlah != null && (
              <span className={`rounded-full px-1.5 text-xs ${aktif ? "bg-white/20" : "bg-slate-100 text-slate-500"}`}>{p.jumlah}</span>
            )}
          </button>
        );
      })}
    </div>
  );
}

// Panel dialog sederhana (memakai elemen <dialog> bawaan browser)
export function Dialog({
  terbuka,
  onTutup,
  judul,
  children,
}: {
  terbuka: boolean;
  onTutup: () => void;
  judul: string;
  children: React.ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (terbuka && !d.open) d.showModal();
    if (!terbuka && d.open) d.close();
  }, [terbuka]);

  return (
    <dialog
      ref={ref}
      onClose={onTutup}
      onClick={(e) => e.target === ref.current && onTutup()}
      className="m-auto w-[calc(100%-2rem)] max-w-lg rounded-2xl p-0 shadow-2xl backdrop:bg-slate-900/50"
    >
      <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
        <h2 className="text-base font-bold text-slate-900">{judul}</h2>
        <button type="button" onClick={onTutup} aria-label="Tutup" className="grid h-8 w-8 place-items-center rounded-lg text-slate-500 hover:bg-slate-100">
          <X className="h-4 w-4" />
        </button>
      </div>
      <div className="max-h-[75vh] overflow-y-auto px-5 py-4">{children}</div>
    </dialog>
  );
}

export function Label({ htmlFor, children, wajib = false }: { htmlFor: string; children: React.ReactNode; wajib?: boolean }) {
  return (
    <label htmlFor={htmlFor} className="mb-1.5 block text-sm font-semibold text-slate-800">
      {children} {wajib && <span className="text-red-600">*</span>}
    </label>
  );
}
