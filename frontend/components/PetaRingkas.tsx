"use client";

import { useState } from "react";
import { Droplets, Gauge, Layers, Map, Maximize2, Tent } from "lucide-react";
import { POSKO, POS_PANTAU, WILAYAH, ZONA_RW } from "@/lib/data";
import { STATUS, URUTAN_STATUS } from "@/lib/status";

// Peta ringkas berbentuk skematik (bukan skala sebenarnya).
// Halaman "Peta Banjir" lengkap nanti memakai Leaflet + OpenStreetMap.

const ZONA_BENTUK: Record<string, { d: string; label: [number, number] }> = {
  "RW 01": { d: "M0 0 H210 L195 170 L0 180 Z", label: [100, 128] },
  "RW 02": { d: "M210 0 H420 L405 160 L195 170 Z", label: [300, 50] },
  "RW 03": { d: "M420 0 H600 V175 L405 160 Z", label: [520, 62] },
  "RW 04": { d: "M0 180 L195 170 L215 340 H0 Z", label: [56, 300] },
  "RW 05": { d: "M195 170 L405 160 L420 340 H215 Z", label: [300, 318] },
  "RW 06": { d: "M405 160 L600 175 V340 H420 Z", label: [560, 196] },
};

const SUNGAI = "M -10 60 C 120 40, 170 140, 280 150 S 430 230, 610 300";

const POSISI_POS_PANTAU: Record<string, [number, number]> = { P1: [60, 61], P2: [280, 150], P3: [448, 220] };
const POSISI_POSKO: Record<string, [number, number]> = { K1: [118, 236], K2: [318, 262], K3: [330, 92], K4: [515, 108] };
const GENANGAN: [number, number][] = [
  [170, 205],
  [245, 196],
  [352, 222],
  [420, 268],
  [478, 292],
  [548, 304],
];

const LAPISAN = [
  { id: "zona", label: "Zona RW", ikon: Layers },
  { id: "genangan", label: "Genangan", ikon: Droplets },
  { id: "posko", label: "Posko", ikon: Tent },
  { id: "pantau", label: "Pos Pantau", ikon: Gauge },
] as const;

type IdLapisan = (typeof LAPISAN)[number]["id"];

export default function PetaRingkas() {
  const [aktif, setAktif] = useState<Record<IdLapisan, boolean>>({
    zona: true,
    genangan: true,
    posko: true,
    pantau: true,
  });

  return (
    <section id="peta" className="rounded-2xl bg-white p-5 shadow-xl shadow-navy-950/20 sm:p-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex items-start gap-3">
          <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-brand-50 text-brand-500 ring-1 ring-brand-100">
            <Map className="h-5 w-5" />
          </span>
          <div>
            <h2 className="text-lg font-bold text-slate-900">Peta Ringkas Kelurahan {WILAYAH.kelurahan}</h2>
            <p className="text-sm leading-relaxed text-slate-500">
              Kondisi tiap RW, titik genangan, posko, dan pos pantau sungai.
            </p>
          </div>
        </div>
        <a
          href="#peta"
          className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold text-sky-700 ring-1 ring-sky-200 transition hover:bg-sky-50"
        >
          <Maximize2 className="h-4 w-4" />
          Buka Peta Lengkap
        </a>
      </div>

      <div className="mt-5 flex flex-wrap gap-2" aria-label="Tampilkan lapisan peta">
        {LAPISAN.map(({ id, label, ikon: Ikon }) => (
          <button
            key={id}
            type="button"
            aria-pressed={aktif[id]}
            onClick={() => setAktif((a) => ({ ...a, [id]: !a[id] }))}
            className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-sm font-semibold ring-1 transition ${
              aktif[id]
                ? "bg-navy-900 text-white ring-navy-900"
                : "bg-white text-slate-500 ring-slate-200 hover:text-slate-700"
            }`}
          >
            <Ikon className="h-4 w-4" />
            {label}
          </button>
        ))}
      </div>

      <div className="relative mt-4 overflow-hidden rounded-xl bg-[#eef4fa] ring-1 ring-slate-200">
        <svg
          viewBox="0 0 600 340"
          className="block h-auto w-full"
          role="img"
          aria-label={`Peta skematik Kelurahan ${WILAYAH.kelurahan}: RW 05 dan RW 06 berstatus Siaga, terdapat 6 titik genangan dan 4 posko.`}
        >
          <defs>
            <pattern id="grid" width="24" height="24" patternUnits="userSpaceOnUse">
              <path d="M24 0 H0 V24" fill="none" stroke="#dbe6f1" strokeWidth="1" />
            </pattern>
          </defs>
          <rect width="600" height="340" fill="url(#grid)" />

          {aktif.zona &&
            ZONA_RW.map((z) => {
              const b = ZONA_BENTUK[z.rw];
              const warna = STATUS[z.status].hex;
              return (
                <g key={z.rw}>
                  <path d={b.d} fill={warna} fillOpacity={0.2} stroke="#ffffff" strokeWidth={4} strokeLinejoin="round" />
                  <text
                    x={b.label[0]}
                    y={b.label[1]}
                    textAnchor="middle"
                    className="map-label"
                    fontSize="13"
                    fontWeight="800"
                    fill="#0f2a44"
                  >
                    {z.rw}
                  </text>
                  <text
                    x={b.label[0]}
                    y={b.label[1] + 15}
                    textAnchor="middle"
                    className="map-label"
                    fontSize="10.5"
                    fontWeight="700"
                    fill={warna}
                  >
                    {STATUS[z.status].label}
                  </text>
                </g>
              );
            })}

          {/* Sungai */}
          <path id="sungai" d={SUNGAI} fill="none" stroke="#3b82f6" strokeWidth={20} strokeLinecap="round" opacity={0.85} />
          <path d={SUNGAI} fill="none" stroke="#93c5fd" strokeWidth={5} strokeLinecap="round" strokeDasharray="14 18" />
          <text fontSize="11" fontWeight="700" fill="#1e3a8a" className="map-label" dy={-16}>
            <textPath href="#sungai" startOffset="58%">
              {WILAYAH.sungai}
            </textPath>
          </text>

          {aktif.genangan &&
            GENANGAN.map(([x, y]) => (
              <g key={`${x}-${y}`}>
                <circle cx={x} cy={y} r={7} fill="#2563eb" className="pulse-ring" />
                <circle cx={x} cy={y} r={6} fill="#2563eb" stroke="#ffffff" strokeWidth={2} />
              </g>
            ))}

          {aktif.pantau &&
            POS_PANTAU.map((p) => {
              const [x, y] = POSISI_POS_PANTAU[p.id];
              return (
                <g key={p.id}>
                  <rect
                    x={x - 14}
                    y={y - 14}
                    width={28}
                    height={28}
                    rx={7}
                    fill="#ffffff"
                    stroke={STATUS[p.status].hex}
                    strokeWidth={3}
                  />
                  <text x={x} y={y + 4} textAnchor="middle" fontSize="11" fontWeight="800" fill="#0f2a44">
                    {p.id}
                  </text>
                </g>
              );
            })}

          {aktif.posko &&
            POSKO.map((k) => {
              const [x, y] = POSISI_POSKO[k.id];
              return (
                <g key={k.id}>
                  <circle cx={x} cy={y} r={14} fill="#f2601f" stroke="#ffffff" strokeWidth={3} />
                  <path d={`M${x - 7} ${y + 5} L${x} ${y - 7} L${x + 7} ${y + 5} Z`} fill="#ffffff" />
                  <path d={`M${x - 1.8} ${y + 5} L${x} ${y + 1} L${x + 1.8} ${y + 5} Z`} fill="#f2601f" />
                </g>
              );
            })}
        </svg>
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs font-medium text-slate-600">
        {URUTAN_STATUS.map((s) => (
          <span key={s} className="inline-flex items-center gap-1.5">
            <span className="h-3 w-3 rounded-[4px]" style={{ backgroundColor: STATUS[s].hex, opacity: 0.85 }} />
            {STATUS[s].label}
          </span>
        ))}
        <span className="inline-flex items-center gap-1.5">
          <span className="h-3 w-3 rounded-full bg-blue-600 ring-2 ring-blue-200" /> Genangan
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-3 w-3 rounded-full bg-brand-500" /> Posko
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-3 w-3 rounded-[4px] border-2 border-slate-700 bg-white" /> Pos pantau
        </span>
      </div>
      <p className="mt-2 text-xs text-slate-400">Peta skematik, bukan skala sebenarnya.</p>
    </section>
  );
}
