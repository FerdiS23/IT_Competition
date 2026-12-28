"use client";

import Link from "next/link";
import { Navigation } from "@/components/ikon";
import { alamatArah, STATUS_POSKO } from "@/lib/posko";
import { usePoskoTerdekat } from "./usePoskoTerdekat";

// Daftar posko versi pendek untuk beranda
export default function PoskoRingkas() {
  const { daftar, asal } = usePoskoTerdekat();
  const urut = daftar.slice(0, 4);

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-6">
      <div className="flex items-baseline justify-between gap-3">
        <h2 className="text-xl font-bold text-slate-900">{asal ? `Posko terdekat dari ${asal}` : "Posko yang masih muat"}</h2>
        <Link href="/posko" className="shrink-0 text-sm font-semibold text-blue-700 underline-offset-4 hover:underline">
          Semua posko
        </Link>
      </div>
      <ul className="mt-3 divide-y divide-slate-200">
        {urut.map((p) => {
          const s = STATUS_POSKO[p.status];
          const sisa = Math.max(0, p.kapasitas - p.terisi);
          return (
            <li key={p.id} className="flex items-center gap-4 py-3.5">
              <span className="min-w-0 flex-1">
                <span className="block text-base font-semibold text-slate-900">{p.nama}</span>
                <span className={`mt-0.5 block text-sm ${sisa === 0 ? "font-semibold text-red-700" : "text-slate-600"}`}>
                  {sisa === 0 ? "Penuh" : `Sisa ${sisa} dari ${p.kapasitas} tempat`}
                  {p.km !== null && <span className="font-semibold text-slate-900">, {p.km.toFixed(1).replace(".", ",")} km</span>}
                </span>
                <span className="mt-2 block h-1.5 max-w-[320px] overflow-hidden rounded-full bg-slate-200" aria-hidden="true">
                  <span className={`block h-full ${s.bar}`} style={{ width: `${Math.min(100, (p.terisi / Math.max(1, p.kapasitas)) * 100)}%` }} />
                </span>
              </span>
              <a
                href={alamatArah(p)}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`Petunjuk arah ke ${p.nama}`}
                className="inline-flex min-h-[44px] shrink-0 items-center gap-1.5 rounded-xl border border-slate-300 px-3.5 text-sm font-semibold text-slate-800 transition-colors hover:bg-slate-50"
              >
                <Navigation className="h-4 w-4" /> Arah
              </a>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
