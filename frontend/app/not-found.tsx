import type { Metadata } from "next";
import Link from "next/link";
import { House, LifeBuoy } from "@/components/ikon";

export const metadata: Metadata = { title: "Halaman tidak ditemukan · SiagaGenang" };

export default function TidakDitemukan() {
  return (
    <section className="mx-auto max-w-xl py-12 text-center sm:py-20">
      <h1 className="text-[1.75rem] font-extrabold leading-tight tracking-tight text-slate-900 sm:text-4xl">Halaman ini tidak ada</h1>
      <p className="mt-3 text-base leading-relaxed text-slate-700">
        Alamatnya mungkin salah ketik atau sudah dipindahkan. Kalau kamu sedang terjebak banjir, langsung minta jemput atau telepon 112.
      </p>
      <div className="mt-7 flex flex-col justify-center gap-3 sm:flex-row">
        <Link
          href="/jemput"
          className="inline-flex min-h-[52px] items-center justify-center gap-2 rounded-xl bg-brand-500 px-5 text-base font-bold text-white hover:bg-brand-600"
        >
          <LifeBuoy isi className="h-6 w-6" /> Minta jemput
        </Link>
        <Link
          href="/"
          className="inline-flex min-h-[52px] items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-5 text-base font-bold text-slate-900 hover:bg-slate-50"
        >
          <House className="h-6 w-6" /> Ke beranda
        </Link>
      </div>
    </section>
  );
}
