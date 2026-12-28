
"use client";

import { useState } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import {
  Droplets,
  Check,
  Tent,
  X,
  MapPin,
} from "@/components/ikon";
import { HEX_ZONA } from "@/lib/zona";
import type { Genangan } from "@/lib/data";
import { useDataPublik } from "./DataPublik";
import TombolKonfirmasi from "./TombolKonfirmasi";

// Leaflet membaca `window` saat diimpor, jadi peta hanya dirender di browser
const PetaOSM = dynamic(() => import("./PetaOSM"), {
  ssr: false,
  loading: () => (
    <div className="grid h-[320px] place-items-center text-xs text-slate-500 sm:h-[380px]">
      Memuat peta...
    </div>
  ),
});

const LAPISAN = [
  { id: "zona", label: "Zona lorong" },
  { id: "genangan", label: "Genangan" },
  { id: "posko", label: "Posko" },
] as const;

type IdLapisan = (typeof LAPISAN)[number]["id"];

export default function PetaRingkas({ lengkap = false }: { lengkap?: boolean }) {
  const [aktif, setAktif] = useState<Record<IdLapisan, boolean>>({
    zona: true,
    genangan: true,
    posko: true,
  });

  const [detail, setDetail] = useState<{
    judul: string;
    keterangan: string;
    status?: string;
    warna?: string;
    genangan?: Genangan;
  } | null>(null);

  const { AREA, GENANGAN } = useDataPublik();
  const lorongTergenang = new Set(GENANGAN.map((g) => g.area).filter(Boolean)).size;

  const pilihDetail = (
    judul: string,
    keterangan: string,
    status?: string,
    warna?: string,
    genangan?: Genangan
  ) => {
    setDetail({ judul, keterangan, status, warna, genangan });
  };

  return (
    <section className="flex h-full flex-col rounded-2xl border border-slate-200 bg-white p-4 sm:p-6">
      <div className="flex items-baseline justify-between gap-3">
        <h2 className="text-xl font-bold text-slate-900">BTN Kodam III sekarang</h2>
        {!lengkap && (
          <Link href="/peta" className="shrink-0 text-sm font-semibold text-blue-700 underline-offset-4 hover:underline">
            Peta lengkap
          </Link>
        )}
      </div>
      <p className="mt-1 text-sm text-slate-600">
        {lorongTergenang > 0 ? `${lorongTergenang} dari ${AREA.length} lorong yang tercatat sedang tergenang.` : "Belum ada lorong yang dilaporkan tergenang."} Ketuk lorong atau titik untuk rinciannya.
      </p>

      <div className="-mx-4 mt-4 flex gap-2 overflow-x-auto px-4 sm:mx-0 sm:flex-wrap sm:px-0" role="group" aria-label="Tampilkan di peta">
        {LAPISAN.map(({ id, label }) => (
          <button
            key={id}
            type="button"
            aria-pressed={aktif[id]}
            onClick={() => {
              setAktif((a) => ({ ...a, [id]: !a[id] }));
              setDetail(null);
            }}
            className={`inline-flex min-h-[44px] shrink-0 items-center gap-2 rounded-xl border px-3.5 text-sm font-semibold transition-colors ${
              aktif[id] ? "border-navy-900 bg-white text-slate-900" : "border-slate-300 bg-white text-slate-600"
            }`}
          >
            <span className={`grid h-4 w-4 place-items-center rounded ${aktif[id] ? "bg-navy-900 text-white" : "border border-slate-400"}`}>{aktif[id] && <Check className="h-3 w-3" />}</span>
            {label}
          </button>
        ))}
      </div>

      <div className="relative mt-3 overflow-hidden rounded-xl border border-slate-200 bg-[#edf4fa]">
        <PetaOSM
          aktif={aktif}
          onPilih={pilihDetail}
          tinggi={lengkap ? "h-[380px] sm:h-[600px]" : "h-[340px] sm:h-[440px]"}
        />
      </div>

      {detail && (
        <div className="mt-3 flex items-start gap-3 rounded-xl border border-blue-100 bg-blue-50/70 p-3">
          <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-white text-blue-600 shadow-sm">
            {detail.judul.startsWith("Titik") ? (
              <Droplets className="h-4 w-4" />
            ) : detail.judul.startsWith("Posko") ? (
              <Tent className="h-4 w-4" />
            ) : (
              <MapPin className="h-4 w-4" />
            )}
          </span>
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <p className="text-sm font-bold text-slate-900">
                {detail.judul}
              </p>
              {detail.status && (
                <span
                  className="rounded-full px-2 py-0.5 text-xs font-semibold"
                  style={{
                    color: detail.warna,
                    backgroundColor: `${detail.warna}18`,
                  }}
                >
                  {detail.status}
                </span>
              )}
            </div>
            <p className="mt-1 text-sm leading-relaxed text-slate-700">
              {detail.keterangan}
            </p>
            {detail.genangan && <TombolKonfirmasi key={detail.genangan.id} genangan={detail.genangan} />}
          </div>
          <button
            type="button"
            onClick={() => setDetail(null)}
            aria-label="Tutup detail peta"
            className="rounded-lg p-1 text-slate-500 transition hover:bg-white hover:text-slate-700"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      <ul className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-sm text-slate-700" aria-label="Keterangan warna">
        {[
          { label: "Kena duluan", garis: HEX_ZONA[1] },
          { label: "Menyusul", garis: HEX_ZONA[2] },
          { label: "Belum tercatat", garis: "#94A3B8" },
          { label: "Sungai", garis: "#0EA5E9" },
        ].map((k) => (
          <li key={k.label} className="inline-flex items-center gap-2">
            <span className="h-1.5 w-5 rounded-full" style={{ backgroundColor: k.garis }} /> {k.label}
          </li>
        ))}
        <li className="inline-flex items-center gap-2"><Droplets isi className="h-5 w-5 text-red-600" /> Genangan</li>
        <li className="inline-flex items-center gap-2"><Tent isi className="h-5 w-5 text-brand-500" /> Posko</li>
      </ul>

      {lengkap && (
        <p className="mt-3 text-sm text-slate-600">Garis tepi perumahan adalah perkiraan. Peta dasar © kontributor OpenStreetMap.</p>
      )}
    </section>
  );
}
