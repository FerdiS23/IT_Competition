
"use client";

import { useState } from "react";
import {
  ArrowDownRight,
  ArrowRight,
  ArrowUpRight,
  Clock,
  Gauge,
  Megaphone,
  UserRound,
  Activity,
  Waves,
  X,
} from "lucide-react";
import StatusBadge from "./StatusBadge";
import { BATAS, POS_PANTAU, WILAYAH, type Tren } from "@/lib/data";
import { STATUS, formatDesimal } from "@/lib/status";

const TAB = [
  { id: "semua", label: "Semua Pos" },
  { id: "perhatian", label: "Perlu Perhatian" },
] as const;

const TREN_IKON: Record<
  Tren,
  { ikon: typeof ArrowUpRight; warna: string; label: string }
> = {
  naik: {
    ikon: ArrowUpRight,
    warna: "text-orange-600",
    label: "Naik",
  },
  stabil: {
    ikon: ArrowRight,
    warna: "text-slate-500",
    label: "Stabil",
  },
  turun: {
    ikon: ArrowDownRight,
    warna: "text-emerald-600",
    label: "Turun",
  },
};

export default function PosPantauCard({
  className = "",
}: {
  className?: string;
}) {
  const [tab, setTab] = useState<(typeof TAB)[number]["id"]>("semua");
  const [detailId, setDetailId] = useState<string | null>(null);

  const daftar =
    tab === "semua"
      ? POS_PANTAU
      : POS_PANTAU.filter((p) => STATUS[p.status].level >= 2);

  const jumlahPerhatian = POS_PANTAU.filter(
    (p) => STATUS[p.status].level >= 2
  ).length;

  return (
    <section
      id="pos-pantau"
      className={`flex h-full flex-col rounded-2xl border border-slate-200 bg-white p-4 shadow-sm transition hover:shadow-md sm:p-5 ${className}`}
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-start gap-3">
          <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-blue-50 text-blue-600">
            <Gauge className="h-5 w-5" />
          </span>
          <div>
            <h2 className="text-base font-bold text-slate-900 sm:text-lg">
              Pos Pantau Sungai
            </h2>
            <p className="mt-1 text-xs leading-relaxed text-slate-500">
              Ketinggian air {WILAYAH.sungai} berdasarkan laporan petugas RT/RW.
            </p>
          </div>
        </div>

        <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-1 text-[10px] font-semibold text-emerald-700">
          <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
          Pemantauan
        </span>
      </div>

      <div className="mt-4 grid grid-cols-2 gap-2">
        <div className="rounded-xl border border-slate-100 bg-slate-50/80 p-3">
          <p className="text-[10px] font-medium text-slate-500">
            Total titik pantau
          </p>
          <div className="mt-1 flex items-baseline gap-1.5">
            <span className="text-xl font-bold text-slate-900">
              {POS_PANTAU.length}
            </span>
            <span className="text-[10px] text-slate-500">lokasi</span>
          </div>
        </div>

        <div className="rounded-xl border border-orange-100 bg-orange-50/70 p-3">
          <p className="text-[10px] font-medium text-orange-700">
            Perlu perhatian
          </p>
          <div className="mt-1 flex items-baseline gap-1.5">
            <span className="text-xl font-bold text-orange-700">
              {jumlahPerhatian}
            </span>
            <span className="text-[10px] text-orange-600">lokasi</span>
          </div>
        </div>
      </div>

      <div
        className="mt-4 grid grid-cols-2 gap-1 rounded-xl bg-slate-100 p-1"
        role="tablist"
        aria-label="Filter pos pantau"
      >
        {TAB.map((t) => (
          <button
            key={t.id}
            type="button"
            role="tab"
            aria-selected={tab === t.id}
            onClick={() => {
              setTab(t.id);
              setDetailId(null);
            }}
            className={`rounded-lg px-3 py-2.5 text-xs font-semibold transition ${
              tab === t.id
                ? "bg-white text-blue-700 shadow-sm"
                : "text-slate-500 hover:text-slate-800"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      <ul className="mt-1 divide-y divide-slate-100">
        {daftar.map((p) => {
          const T = TREN_IKON[p.tren];
          const persen = Math.min(
            100,
            Math.max(0, (p.tinggiMeter / BATAS.maksimal) * 100)
          );
          const terbuka = detailId === p.id;

          return (
            <li key={p.id} className="py-3.5">
              <div className="flex gap-3">
                <div className="flex w-[62px] shrink-0 flex-col items-center justify-center rounded-xl border border-slate-200 bg-slate-50 py-2">
                  <T.ikon
                    className={`h-4 w-4 ${T.warna}`}
                    aria-hidden="true"
                  />
                  <span className="mt-1 text-xl font-bold leading-none text-slate-900">
                    {formatDesimal(p.tinggiMeter)}
                  </span>
                  <span className="mt-1 text-[10px] font-medium text-slate-500">
                    meter
                  </span>
                </div>

                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="text-sm font-bold text-slate-900">
                      {p.nama}
                    </p>
                    <StatusBadge status={p.status} />
                  </div>

                  <p className="mt-1 text-xs text-slate-500">
                    Dekat {p.lokasi}
                  </p>

                  <div className="mt-1.5 flex items-center gap-1 text-[10px] font-semibold">
                    <Activity className={`h-3 w-3 ${T.warna}`} />
                    <span className={T.warna}>{T.label}</span>
                    <span className="font-normal text-slate-400">
                      · {p.perubahan}
                    </span>
                  </div>

                  <div
                    className="relative mt-2.5 h-2 overflow-visible rounded-full bg-slate-100"
                    role="img"
                    aria-label={`Ketinggian ${formatDesimal(p.tinggiMeter)} meter dari batas maksimal ${BATAS.maksimal} meter`}
                  >
                    <div
                      className={`h-full rounded-full transition-all duration-500 ${STATUS[p.status].bar}`}
                      style={{ width: `${persen}%` }}
                    />

                    {[BATAS.waspada, BATAS.siaga, BATAS.awas].map((b) => (
                      <span
                        key={b}
                        className="absolute top-1/2 h-3.5 w-0.5 -translate-y-1/2 rounded bg-slate-400"
                        style={{
                          left: `${(b / BATAS.maksimal) * 100}%`,
                        }}
                      />
                    ))}
                  </div>

                  <div className="mt-2.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-[10px] text-slate-400">
                    <span className="inline-flex items-center gap-1">
                      <Clock className="h-3 w-3" />
                      {p.diperbarui} WITA
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <UserRound className="h-3 w-3" />
                      {p.petugas}
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={() =>
                      setDetailId(terbuka ? null : p.id)
                    }
                    aria-expanded={terbuka}
                    className="mt-2 inline-flex items-center gap-1 text-[11px] font-semibold text-blue-700 transition hover:text-blue-900"
                  >
                    {terbuka ? "Tutup detail" : "Detail pemantauan"}
                    <ArrowRight
                      className={`h-3 w-3 transition-transform ${
                        terbuka ? "rotate-90" : ""
                      }`}
                    />
                  </button>

                  {terbuka && (
                    <div className="mt-2 rounded-lg border border-slate-100 bg-slate-50 p-3">
                      <div className="flex items-center gap-2">
                        <Waves className="h-4 w-4 text-blue-600" />
                        <p className="text-xs font-semibold text-slate-800">
                          Informasi {p.nama}
                        </p>
                      </div>
                      <div className="mt-2 grid grid-cols-2 gap-2">
                        <div>
                          <p className="text-[10px] text-slate-400">
                            Ketinggian air
                          </p>
                          <p className="mt-0.5 text-sm font-bold text-slate-800">
                            {formatDesimal(p.tinggiMeter)} meter
                          </p>
                        </div>
                        <div>
                          <p className="text-[10px] text-slate-400">
                            Status saat ini
                          </p>
                          <div className="mt-1">
                            <StatusBadge status={p.status} />
                          </div>
                        </div>
                        <div>
                          <p className="text-[10px] text-slate-400">
                            Perubahan
                          </p>
                          <p className="mt-0.5 text-xs font-semibold text-slate-700">
                            {p.perubahan}
                          </p>
                        </div>
                        <div>
                          <p className="text-[10px] text-slate-400">
                            Petugas
                          </p>
                          <p className="mt-0.5 text-xs font-semibold text-slate-700">
                            {p.petugas}
                          </p>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </li>
          );
        })}
      </ul>

      {daftar.length === 0 && (
        <div className="rounded-xl border border-dashed border-slate-200 py-8 text-center">
          <Gauge className="mx-auto h-7 w-7 text-slate-300" />
          <p className="mt-2 text-xs font-semibold text-slate-600">
            Tidak ada pos yang perlu perhatian
          </p>
          <p className="mt-1 text-[10px] text-slate-400">
            Semua pos berada dalam kondisi normal.
          </p>
        </div>
      )}

      <div className="mt-2 rounded-lg bg-slate-50 p-3">
        <p className="text-[10px] font-semibold text-slate-600">
          Batas ketinggian air
        </p>
        <div className="mt-2 flex flex-wrap gap-x-3 gap-y-2">
          <span className="inline-flex items-center gap-1 text-[10px] text-slate-500">
            <span className="h-2 w-2 rounded-full bg-yellow-400" />
            Waspada {formatDesimal(BATAS.waspada)} m
          </span>
          <span className="inline-flex items-center gap-1 text-[10px] text-slate-500">
            <span className="h-2 w-2 rounded-full bg-orange-500" />
            Siaga {formatDesimal(BATAS.siaga)} m
          </span>
          <span className="inline-flex items-center gap-1 text-[10px] text-slate-500">
            <span className="h-2 w-2 rounded-full bg-red-500" />
            Awas {formatDesimal(BATAS.awas)} m
          </span>
        </div>
      </div>

      <a
        href="/lapor"
        className="mt-4 flex items-center justify-center gap-2 rounded-xl border border-orange-200 bg-orange-50 px-4 py-3 text-xs font-semibold text-orange-700 transition hover:border-orange-300 hover:bg-orange-100"
      >
        <Megaphone className="h-4 w-4" />
        Lapor Genangan di Sekitarmu
      </a>

      <p className="mt-3 text-center text-[10px] leading-relaxed text-slate-400">
        Data pemantauan ditampilkan berdasarkan informasi yang tersedia.
      </p>
    </section>
  );
}
