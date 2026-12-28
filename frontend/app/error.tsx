"use client";

import { PhoneCall, RefreshCw } from "@/components/ikon";

// Tampil jika sebuah halaman gagal dimuat, sebagai ganti layar kosong
export default function Galat({ reset }: { error: Error; reset: () => void }) {
  return (
    <section className="mx-auto max-w-xl py-12 text-center sm:py-20" role="alert">
      <h1 className="text-[1.75rem] font-extrabold leading-tight tracking-tight text-slate-900 sm:text-4xl">Halaman ini gagal dimuat</h1>
      <p className="mt-3 text-base leading-relaxed text-slate-700">Tekan muat ulang. Kalau kamu dalam bahaya, jangan menunggu halaman ini: telepon 112.</p>
      <div className="mt-7 flex flex-col justify-center gap-3 sm:flex-row">
        <a
          href="tel:112"
          className="inline-flex min-h-[52px] items-center justify-center gap-2 rounded-xl bg-red-600 px-5 text-base font-bold text-white hover:bg-red-700"
        >
          <PhoneCall className="h-6 w-6" /> Telepon 112
        </a>
        <button
          type="button"
          onClick={reset}
          className="inline-flex min-h-[52px] items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-5 text-base font-bold text-slate-900 hover:bg-slate-50"
        >
          <RefreshCw className="h-5 w-5" /> Muat ulang
        </button>
      </div>
    </section>
  );
}
