"use client";

import { useState } from "react";
import { ArrowDownRight, ArrowRight, ArrowUpRight, Clock, Gauge, Megaphone, UserRound } from "lucide-react";
import StatusBadge from "./StatusBadge";
import { BATAS, POS_PANTAU, WILAYAH, type Tren } from "@/lib/data";
import { STATUS, formatDesimal } from "@/lib/status";

const TAB = [
  { id: "semua", label: "Semua Pos" },
  { id: "perhatian", label: "Perlu Perhatian" },
] as const;

const TREN_IKON: Record<Tren, { ikon: typeof ArrowUpRight; warna: string }> = {
  naik: { ikon: ArrowUpRight, warna: "text-orange-600" },
  stabil: { ikon: ArrowRight, warna: "text-slate-500" },
  turun: { ikon: ArrowDownRight, warna: "text-emerald-600" },
};

export default function PosPantauCard({ className = "" }: { className?: string }) {
  const [tab, setTab] = useState<(typeof TAB)[number]["id"]>("semua");
  const daftar = tab === "semua" ? POS_PANTAU : POS_PANTAU.filter((p) => STATUS[p.status].level >= 2);

  return (
    <section
      id="pos-pantau"
      className={`flex flex-col rounded-2xl bg-white p-5 shadow-xl shadow-navy-950/20 sm:p-6 ${className}`}
    >
      <div className="flex items-start gap-3">
        <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-sky-50 text-sky-600 ring-1 ring-sky-100">
          <Gauge className="h-5 w-5" />
        </span>
        <div>
          <h2 className="text-lg font-bold text-slate-900">Pos Pantau Sungai</h2>
          <p className="text-sm leading-relaxed text-slate-500">
            Ketinggian air {WILAYAH.sungai}, diisi langsung oleh petugas RT/RW.
          </p>
        </div>
      </div>

      <div className="mt-5 flex border-b border-slate-200" role="tablist" aria-label="Filter pos pantau">
        {TAB.map((t) => (
          <button
            key={t.id}
            role="tab"
            aria-selected={tab === t.id}
            onClick={() => setTab(t.id)}
            className={`-mb-px flex-1 border-b-2 px-2 pb-3 text-sm font-semibold transition ${
              tab === t.id
                ? "border-brand-500 text-slate-900"
                : "border-transparent text-slate-500 hover:text-slate-700"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      <ul className="divide-y divide-slate-100">
        {daftar.map((p) => {
          const T = TREN_IKON[p.tren];
          const persen = Math.min(100, (p.tinggiMeter / BATAS.maksimal) * 100);
          return (
            <li key={p.id} className="flex gap-4 py-4">
              <div className="flex w-[70px] shrink-0 flex-col items-center justify-center rounded-xl border border-slate-200 bg-slate-50/60 py-2">
                <T.ikon className={`h-4 w-4 ${T.warna}`} aria-hidden />
                <span className="mt-0.5 text-xl font-extrabold leading-none text-slate-900">
                  {formatDesimal(p.tinggiMeter)}
                </span>
                <span className="mt-1 text-[11px] font-medium text-slate-500">meter</span>
              </div>

              <div className="min-w-0 flex-1">
                <div className="flex items-start justify-between gap-2">
                  <p className="font-semibold text-slate-900">{p.nama}</p>
                  <StatusBadge status={p.status} />
                </div>
                <p className="text-sm text-slate-500">
                  {p.lokasi} · {p.perubahan}
                </p>

                <div
                  className="relative mt-2.5 h-2 rounded-full bg-slate-100"
                  role="img"
                  aria-label={`Ketinggian ${formatDesimal(p.tinggiMeter)} meter dari patok ${BATAS.maksimal} meter`}
                >
                  <div className={`h-2 rounded-full ${STATUS[p.status].bar}`} style={{ width: `${persen}%` }} />
                  {[BATAS.waspada, BATAS.siaga, BATAS.awas].map((b) => (
                    <span
                      key={b}
                      className="absolute top-1/2 h-3.5 w-0.5 -translate-y-1/2 rounded bg-slate-300"
                      style={{ left: `${(b / BATAS.maksimal) * 100}%` }}
                    />
                  ))}
                </div>

                <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-500">
                  <span className="inline-flex items-center gap-1">
                    <Clock className="h-3.5 w-3.5" /> Update {p.diperbarui} WITA
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <UserRound className="h-3.5 w-3.5" /> {p.petugas}
                  </span>
                </div>
              </div>
            </li>
          );
        })}
      </ul>

      <p className="mt-1 text-xs text-slate-400">
        Garis abu-abu pada bar menandai batas Waspada ({formatDesimal(BATAS.waspada)} m), Siaga (
        {formatDesimal(BATAS.siaga)} m), dan Awas ({formatDesimal(BATAS.awas)} m).
      </p>

      <a
        id="lapor"
        href="#lapor"
        className="mt-5 flex items-center justify-center gap-2 rounded-xl border-2 border-dashed border-brand-500/40 bg-brand-50/60 px-4 py-3 text-[15px] font-semibold text-brand-600 transition hover:border-brand-500 hover:bg-brand-50"
      >
        <Megaphone className="h-[18px] w-[18px]" />
        Lapor Genangan di Sekitarmu
      </a>

      <a
        href="#pos-pantau"
        className="mt-4 inline-flex items-center justify-center gap-1 text-sm font-semibold text-sky-700 hover:text-sky-800 sm:justify-end"
      >
        Lihat riwayat ketinggian air <ArrowRight className="h-4 w-4" />
      </a>
    </section>
  );
}
