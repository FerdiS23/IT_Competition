"use client";

import { LABEL_ZONA, MULAI_ZONA } from "@/lib/zona";
import { useDataPublik } from "./DataPublik";

const NOMOR: Record<number, string> = { 1: "bg-blue-700 text-white", 2: "bg-blue-400 text-slate-950", 3: "bg-slate-200 text-slate-700" };

// Urutan lorong yang kena air. Tegak di beranda, mendatar di halaman Peta.
export default function ZonaGenangCard({ mendatar = false }: { mendatar?: boolean }) {
  const { AREA, GENANGAN } = useDataPublik();
  const tergenang = new Set(GENANGAN.map((g) => g.area));

  return (
    <section className="h-full rounded-2xl border border-slate-200 bg-white p-4 sm:p-6">
      <h2 className="text-xl font-bold text-slate-900">Urutan air datang</h2>
      <p className="mt-1 max-w-[65ch] text-sm leading-relaxed text-slate-600">
        Air tidak masuk serentak. Urutan ini dari pengalaman warga dan laporan yang sudah diverifikasi.
      </p>

      <ol className={`mt-5 grid gap-6 ${mendatar ? "md:grid-cols-3" : ""}`}>
        {[1, 2, 3].map((z) => {
          const isi = AREA.filter((a) => a.zona === z).sort((a, b) => a.nama.localeCompare(b.nama, "id"));
          return (
            <li key={z} className="flex gap-3.5">
              <span className={`grid h-8 w-8 shrink-0 place-items-center rounded-full text-sm font-bold ${NOMOR[z]}`}>{z}</span>
              <div className="min-w-0">
                <h3 className="text-base font-bold leading-8 text-slate-900">{LABEL_ZONA[z]}</h3>
                <p className="text-sm text-slate-600">{MULAI_ZONA[z]}</p>
                <ul className="mt-2 space-y-1">
                  {isi.map((a) => (
                    <li key={a.id} className="text-sm font-semibold text-slate-900">
                      {a.nama}
                      {tergenang.has(a.nama) && <span className="ml-2 rounded bg-red-100 px-1.5 py-0.5 text-xs font-semibold text-red-800">Tergenang</span>}
                    </li>
                  ))}
                  {isi.length === 0 && <li className="text-sm text-slate-600">Belum ada area tercatat</li>}
                </ul>
              </div>
            </li>
          );
        })}
      </ol>
      <p className="mt-5 border-t border-slate-200 pt-4 text-sm text-slate-600">
        Kalau air di rumahmu sudah naik, jangan menunggu urutan. Segera minta jemput.
      </p>
    </section>
  );
}
